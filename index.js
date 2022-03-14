const pcsclite = require("pcsclite");
const proc = require("./procedures");
var pcsc = pcsclite();

let store = {
  ti: new Buffer.from("9D00C4DF", "hex"),
  rndA: new Buffer.from([
    0x13, 0xc5, 0xdb, 0x8a, 0x59, 0x30, 0x43, 0x9f, 0xc3, 0xde, 0xf9, 0xa4,
    0xc6, 0x75, 0x36, 0x0f,
  ]),
  rndB: null,
  encSeshKey: new Buffer.from("1309C877509E5A215007FF0ED19CA564", "hex"),
  cmacSeshKey: new Buffer.from("4C6626F5E72EA694202139295C7A7FC7", "hex"),
  pdCap1: null,
  pdCap2: null,
  macT: null
};

module.exports.store = store;

pcsc.on("reader", function (reader) {
  console.log("New reader detected", reader.name);

  reader.on("error", function (err) {
    console.log("Error(", this.name, "):", err.message);
  });

  reader.on("status", async function (status) {
    console.log("Status(", this.name, "):", status);
    /* check what has changed */
    var changes = this.state ^ status.state;
    if (changes) {
      if (
        changes & this.SCARD_STATE_EMPTY &&
        status.state & this.SCARD_STATE_EMPTY
      ) {
        console.log("card removed"); /* card removed */
      } else if (
        changes & this.SCARD_STATE_PRESENT &&
        status.state & this.SCARD_STATE_PRESENT
      ) {
        console.log("card inserted"); /* card inserted */
        reader.connect(
          { share_mode: this.SCARD_SHARE_SHARED },
          function (err, protocol) {
            const info = {
              r: reader,
              p: protocol,
            };
            sendCommand("Setup", info, proc.setupReaderCMD).then(() => {
              return sendCommand("Get Orig", info, proc.getOrigSigCMD);
            }).then((data) => {
              return sendCommand("Select App", info, proc.selectNDEFAppCMD);
            }).then((data) => { 
              return sendCommand("Ndef Folder Select", info, proc.selectNDEFFolderCMD);
            }).then((data) => {
              return sendCommand("Get V1", info, proc.getVersionCMD1);
            }).then((data) => {
              return sendCommand("Get V2", info, proc.getVersionCMD2);
            }).then((data) => {
              return sendCommand("Get V3", info, proc.getVersionCMD3);
            }).then((data) => {
              return sendCommand("Get File Settings", info, proc.getFileSettingsCMD);
            }).then((data) => {
              return sendCommand("Auth k1 first", info, proc.authFirstCMD1);
            }).then((data) => {
              return sendCommand("Auth Ev2 k1 first", info, proc.authEV2(data, proc.defaultKey, proc.defaultIV));
            }).then((data) => {
              console.log("Saving Data");
              return proc.setData(data);
            }).then((data) => {
              console.log(proc.writeNDEF(proc.writeArgs, proc.ndef));
              return sendCommand("Write Comm.Full", info, proc.writeNDEF(proc.writeArgs, proc.ndef));
            }).then((data) => { 
              console.log(proc.changeFileSettingsCMD(proc.settingsArgs));
              return sendCommand("Change File Settings", info, proc.changeFileSettingsCMD(proc.settingsArgs));
            }).catch(err => {
              console.log(err);
            });

            

            // .then(() => sendCommand("Get V1", reader, protocol, proc.getVersionCMD1)
            // .then(() => sendCommand("Get V2", reader, protocol, proc.getVersionCMD2)
            // .then(() => sendCommand("Get V3", reader, protocol, proc.getVersionCMD3)
            // .then(() => sendCommand("Auth 1 First", reader, protocol, proc.authFirstCMD1))))))));
            //.then((data) => sendCommand("Auth Ev2 1 First", reader, protocol, proc.authEV2(data, proc.defaultKey, proc.defaultIV)));
            //     .then((data) => proc.setData(data))
            // .then(() => sendCommand("Write Comm.Full", reader, protocol, proc.writeNDEF(proc.writeArgs, proc.ndef))
            // .then(() => sendCommand("Get File Settings", reader, protocol, proc.getFileSettingsCMD())
            // .then(() => sendCommand("Change File Settings", reader, protocol, proc.changeFileSettingsCMD())
            //   .then(proc.setRNDA(new Buffer.from("B98F4C50CF1C2E084FD150E33992B048", "hex")))
            // .then(() => sendCommand("Auth 3 First", reader, protocol, proc.authFirstCMD3)
            //   .then((data) => sendCommand("Auth Ev2 3 First", reader, protocol, proc.authEV2(data, proc.defaultKey, proc.defaultIV))
            //     .then((data) => proc.setData(data))
            // .then(() => sendCommand("ISO Select", reader, protocol, proc.isoSelectCMD)
            // .then(() => sendCommand("ISO Select CC", reader, protocol, proc.isoSelectCCCMD)
            //   .then(() => proc.setRNDA(new Buffer.from("60BE759EDA560250AC57CDDC11743CF6", "hex")))
            // .then(() => sendCommand("Auth Non First", reader, protocol, proc.authNonFirstCMD)
            //   .then((data) => sendCommand("Auth Ev2 Non First", reader, protocol, proc.authEV2(data, proc.defaultKey, proc.defaultIV))
            //   .then((data) => proc.setData(data)
            //   ))))))))))))))))));
          }
        );
      }
    }
  });
});

const sendCommand = (comm, info, data) => {
  return new Promise((resolve, reject) => {
    info.r.transmit(data, 200, info.p, (err, data) => {
      if (err) {
        reject(err);
      } else {
        console.log(comm);
        console.log("Response:", data);
        resolve(data);
      }
    });
  });
};

pcsc.on("error", function (err) {
  console.log("PCSC error", err.message);
});
