const cmds = require("./procedures");
const program = require("./index");
module.exports.data = new Buffer.from("", "hex");

module.exports.cmdList = [
  {
    name: "Setup",
    cmd: cmds.setupReaderCMD,
  },
  {
    name: "GetOrig",
    cmd: cmds.getOrigSigCMD,
  },
  {
    name: "SelectApp",
    cmd: cmds.selectNDEFAppCMD,
  },
  {
    name: "SelectFolder",
    cmd: cmds.selectNDEFFolderCMD,
  },
  {
    name: "Get V1",
    cmd: cmds.getVersionCMD1,
  },
  {
    name: "Get V2",
    cmd: cmds.getVersionCMD2,
  },
  {
    name: "Get V3",
    cmd: cmds.getVersionCMD3,
  },
  {
    name: "AuthFirstCMD1",
    cmd: cmds.authFirstCMD1,
  },
  {
    name: "Auth EV2 Begins",
    cmd: cmds.authEV2(this.data, cmds.defaultKey, cmds.defaultIV),
  },
  {
    name: "SAVING DATA",
    cmd: cmds.setData(this.data),
    save: true,
  },
  {
    name: "Write NDEF with Comm.Full",
    cmd: cmds.writeNDEF(cmds.writeArgs, cmds.ndef),
  },
  {
    name: "Auth Again",
    cmd: cmds.getFileSettingsCMD(),
  },
  {
    name: "Change File Settings",
    cmd: cmds.changeFileSettingsCMD(),
  },
  {
    name: "Changing RNDA",
    cmd: cmds.setRNDA(
      new Buffer.from("B98F4C50CF1C2E084FD150E33992B048", "hex")
    ),
    save: true,
  },
  {
    name: "Auth First CMD Key 3",
    cmd: cmds.authFirstCMD3,
  },
  {
    name: "Auth EV2 Key 3",
    cmd: cmds.authEV2(this.data, cmds.defaultKey, cmds.defaultIV),
  },
  {
    name: "SAVING DATA",
    cmd: cmds.setData(this.data),
    save: true,
  },
  {
    name: "ISO Select",
    cmd: cmds.isoSelectCMD,
  },
  {
    name: "ISO Select CC",
    cmd: cmds.isoSelectCCCMD,
  },
  {
    name: "Changing RNDA",
    cmd: cmds.setRNDA(
      new Buffer.from("60BE759EDA560250AC57CDDC11743CF6", "hex")
    ),
    save: true,
  },
  {
    name: "Auth Non First",
    cmd: cmds.authNonFirstCMD,
  },
  {
    name: "Auth EV2 NonFirst",
    cmd: cmds.authEV2(this.data, cmds.defaultKey, cmds.defaultIV),
  },
  {
    name: "SAVING DATA",
    cmd: cmds.setData(this.data),
    save: true,
  },
];
