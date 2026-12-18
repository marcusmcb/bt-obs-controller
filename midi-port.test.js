const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { findMidiPort } = require('./midi-port');

test('selects a matching controller regardless of port order and case', () => {
  assert.deepEqual(findMidiPort(['MOTU', 'SMC-PAD Pocket MIDI In'], 'smc-pad pocket'), {
    name: 'SMC-PAD Pocket MIDI In',
    index: 1,
  });
  assert.equal(findMidiPort(['SMC-PAD Pocket', 'MOTU'], 'SMC-PAD Pocket').index, 0);
});

test('accepts a configured virtual input name', () => {
  assert.equal(findMidiPort(['MOTU', 'OBS MIDI Bridge'], 'OBS MIDI Bridge').index, 1);
});

test('rejects missing, empty, and ambiguous input names', () => {
  assert.throws(() => findMidiPort(['MOTU'], 'SMC-PAD Pocket'), /No MIDI input matches/);
  assert.throws(() => findMidiPort([], 'SMC-PAD Pocket'), /No MIDI input matches/);
  assert.throws(() => findMidiPort(['MOTU'], '  '), /must not be empty/);
  assert.throws(() => findMidiPort(['SMC-PAD Pocket A', 'SMC-PAD Pocket B'], 'SMC-PAD Pocket'), /Multiple MIDI inputs/);
});

test('opens the controller and switches the mapped scene on a pad press', async () => {
  let openedPort;
  let onMessage;
  let sceneRequest;
  class Input {
    getPortCount() { return 2; }
    getPortName(index) { return ['MOTU', 'SMC-PAD Pocket'][index]; }
    openPort(index) { openedPort = index; }
    on(event, handler) {
      assert.equal(event, 'message');
      onMessage = handler;
    }
  }
  class OBSWebSocket {
    async connect() {}
    async call(method, params) { sceneRequest = { method, sceneName: params.sceneName }; }
  }
  const modules = {
    midi: { Input },
    dotenv: { config() {} },
    'obs-websocket-js': { OBSWebSocket },
    './midi-port': { findMidiPort },
  };
  const source = fs.readFileSync(path.join(__dirname, 'obs-scene-changer.js'), 'utf8');
  vm.runInNewContext(source, {
    require: (name) => {
      assert.ok(Object.hasOwn(modules, name), `Unexpected module: ${name}`);
      return modules[name];
    },
    process: { env: {}, argv: [], exit: () => assert.fail('Unexpected exit') },
    console: { log() {}, error: (message) => assert.fail(message) },
  });

  assert.equal(openedPort, 1);
  await onMessage(0, [153, 48, 127]);
  assert.deepEqual(sceneRequest, { method: 'SetCurrentProgramScene', sceneName: 'LIVE VIEW - Main' });
});
