/**
 * Copyright (c) 2019 Rafael da Silva Rocha. MIT License.
 *
 * Regression tests for the FIR LPF and for interleaving/de-interleaving
 * channels of different lengths.
 */

var assert = assert || require('assert');
var WaveFile = WaveFile || require('../loader.js');

/**
 * Resample a single-sample impulse and return the requested samples.
 * @param {string} bitDepth The bit depth of the source file.
 * @param {number} order The FIR order.
 * @param {number} len How many samples to return.
 * @return {!Array<number>}
 */
function impulseResponse(bitDepth, order, len) {
    var wav = new WaveFile();
    wav.fromScratch(1, 8000, bitDepth, [1, 0, 0, 0, 0, 0, 0, 0]);
    wav.toSampleRate(16000, {
        method: 'point',
        LPF: true,
        LPFType: 'FIR',
        LPForder: order
    });
    return Array.prototype.slice.call(wav.getSamples(), 0, len);
}

describe('FIR LPF, order 6, keeps the last tap', function() {

    // Float64 samples, so the expected values are exact
    var samples = impulseResponse('64', 6, 7);

    it('should have the expected first 7 samples', function() {
        assert.deepStrictEqual(samples, [
            0.6497976916339481,
            0.6497976916339482,
            0.3200768644471859,
            0.05455082045346186,
            -0.013354878364845137,
            -0.008873968676086585,
            -0.002196529493664014
        ]);
    });
});

describe('FIR LPF, order 10, keeps the last tap', function() {

    // Float64 samples, so the expected values are exact
    var samples = impulseResponse('64', 10, 6);

    it('should have the expected first 6 samples', function() {
        assert.deepStrictEqual(samples, [
            0.703483872619471,
            0.7034838726194709,
            0.34547299987061786,
            0.016925172721075604,
            -0.06462625330793849,
            -0.018766176526627584
        ]);
    });
});

describe('Stereo file built from interleaved samples', function() {

    var wav = new WaveFile();
    wav.fromScratch(2, 8000, '16', [10, 20, 30, 40, 50]);

    it('left channel should be [10, 30, 50]', function() {
        assert.deepEqual(
            wav.getSamples()[0], new Float64Array([10, 30, 50]));
    });
    it('right channel should be [20, 40, 0]', function() {
        assert.deepEqual(
            wav.getSamples()[1], new Float64Array([20, 40, 0]));
    });
});

describe('Stereo file built from channels of different lengths', function() {

    describe('left channel shorter than the right channel', function() {

        var wav = new WaveFile();
        wav.fromScratch(2, 8000, '16', [[10], [20, 30]]);

        it('left channel should be [10, 0]', function() {
            assert.deepEqual(
                wav.getSamples()[0], new Float64Array([10, 0]));
        });
        it('right channel should be [20, 30]', function() {
            assert.deepEqual(
                wav.getSamples()[1], new Float64Array([20, 30]));
        });
    });

    describe('right channel shorter than the left channel', function() {

        var wav = new WaveFile();
        wav.fromScratch(2, 8000, '16', [[100, 300], [200]]);

        it('left channel should be [100, 300]', function() {
            assert.deepEqual(
                wav.getSamples()[0], new Float64Array([100, 300]));
        });
        it('right channel should be [200, 0]', function() {
            assert.deepEqual(
                wav.getSamples()[1], new Float64Array([200, 0]));
        });
    });
});

describe('Stereo file with even-length channels is unchanged', function() {

    var wav = new WaveFile();
    wav.fromScratch(2, 8000, '16', [10, 20, 30, 40]);

    it('left channel should be [10, 30]', function() {
        assert.deepEqual(
            wav.getSamples()[0], new Float64Array([10, 30]));
    });
    it('right channel should be [20, 40]', function() {
        assert.deepEqual(
            wav.getSamples()[1], new Float64Array([20, 40]));
    });
});

describe('Extra samples in the left channel survive resampling', function() {

    var wav = new WaveFile();
    wav.fromScratch(2, 8000, '16', [[10, 30, 50], [20, 40, 0]]);
    wav.toSampleRate(16000, {method: 'point', LPF: false});

    it('left channel should keep the extra sample', function() {
        assert.deepEqual(
            wav.getSamples()[0], new Float64Array([10, 10, 30, 30, 30, 50]));
    });
    it('right channel should keep the padding', function() {
        assert.deepEqual(
            wav.getSamples()[1], new Float64Array([20, 20, 40, 40, 40, 0]));
    });
});

