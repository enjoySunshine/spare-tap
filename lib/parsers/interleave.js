/*
 * Copyright (c) 2017-2019 Rafael da Silva Rocha.
 *
 * Permission is hereby granted, free of charge, to any person obtaining
 * a copy of this software and associated documentation files (the
 * "Software"), to deal in the Software without restriction, including
 * without limitation the rights to use, copy, modify, merge, publish,
 * distribute, sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so, subject to
 * the following conditions:
 *
 * The above copyright notice and this permission notice shall be
 * included in all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
 * LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
 * OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
 * WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 *
 */

/**
 * @fileoverview The interleave function.
 */

/**
 * Interleave de-interleaved samples.
 * Channels are padded with zeroes to the length of the longest channel,
 * and an incomplete final frame is padded with zeroes, so no samples
 * are dropped.
 * @param {!(Array|TypedArray)} samples The samples.
 * @param {number=} numChannels The number of channels. Only needed when
 *   the samples are already interleaved.
 * @return {!(Array|TypedArray)}
 */
export function interleave(samples, numChannels=1) {
  /** @type {!(Array|TypedArray)} */
  let finalSamples = [];
  if (samples.length > 0) {
    if (samples[0].constructor !== Number) {
      // Use the longest channel, so shorter channels are padded with
      // zeroes instead of being truncated
      /** @type {number} */
      let len = 0;
      for (let i = 0, subLen = samples.length; i < subLen; i++) {
        len = Math.max(len, samples[i].length);
      }
      finalSamples = new Float64Array(len * samples.length);
      for (let i = 0, x = 0; i < len; i++) {
        for (let j = 0, subLen = samples.length; j < subLen; j++, x++) {
          finalSamples[x] = i < samples[j].length ? samples[j][i] : 0;
        }
      }
    } else {
      // Pad an incomplete final frame with zeroes
      finalSamples = samples;
      /** @type {number} */
      let remainder = samples.length % numChannels;
      if (remainder) {
        finalSamples = [];
        for (let i = 0, len = samples.length; i < len; i++) {
          finalSamples.push(samples[i]);
        }
        for (let i = 0; i < numChannels - remainder; i++) {
          finalSamples.push(0);
        }
      }
    }
  }
  return finalSamples;
}

/**
 * De-interleave samples into multiple channels.
 * @param {!(Array|TypedArray)} samples The samples.
 * @param {number} numChannels The number of channels to split the samples.
 * @param {Function} [OutputObject=Float64Array] The type of object to
 *   write the de-interleaved samples.
 * @return {!(Array|TypedArray)}
 */
export function deInterleave(samples, numChannels, OutputObject=Float64Array) {
  /** @type {!(Array|TypedArray)} */
  let finalSamples = [];
  for (let i = 0; i < numChannels; i++) {
    finalSamples[i] = new OutputObject(Math.ceil(samples.length / numChannels));
  }
  for (let i = 0; i < numChannels; i++) {
    for (let j = i, s = 0; j < samples.length; j+= numChannels, s++) {
      finalSamples[i][s] = samples[j];
    }
  }
  return finalSamples;
}
