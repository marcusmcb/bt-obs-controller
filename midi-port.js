function findMidiPort(portNames, inputName) {
  const search = inputName.trim().toLowerCase();
  if (!search) {
    throw new Error('MIDI_INPUT_NAME must not be empty.');
  }

  const matches = portNames
    .map((name, index) => ({ name, index }))
    .filter(({ name }) => name.toLowerCase().includes(search));

  if (matches.length === 0) {
    throw new Error(`No MIDI input matches "${inputName}". Check the available ports and Bluetooth MIDI setup.`);
  }
  if (matches.length > 1) {
    throw new Error(`Multiple MIDI inputs match "${inputName}". Set MIDI_INPUT_NAME to a more specific name.`);
  }
  return matches[0];
}

module.exports = { findMidiPort };
