const crypto = require("crypto");
const aesCmac = require("node-aes-cmac").aesCmac;
const algorithm = "aes-128-cbc";
const program = require("./index");

const prefixSV1 = new Buffer.from([0xa5, 0x5a, 0x00, 0x01, 0x00, 0x80]);

const prefixSV2 = new Buffer.from([0x5a, 0xa5, 0x00, 0x01, 0x00, 0x80]);

module.exports.defaultIV = new Buffer.alloc(16, 0x00, "hex");

module.exports.defaultKey = new Buffer.alloc(16, 0x00, "hex");

// module.exports.ndef = {
//   len: new Buffer.from([0x00, 0x4f]),
//   header: new Buffer.from([0xd1, 0x01, 0x4d, 0x55, 0x04]),
//   data: new Buffer.from(
//     "706f7274616c6d657263682e636f6d2f6974656d3f653d303030303030303030303030303030303030303030303030303030303030303026633d303030303030303030303030303030300000000000000000000000000000000000000000000000000000000000000000000000008000000000000000000000",
//     "hex"
//   ),
//   cmd: new Buffer.from([0x00, 0xd6, 0x00, 0x00, 0x51]),
// };

module.exports.ndef = {
  len: new Buffer.from([0x00, 0x51]),
  header: new Buffer.from([0xd1, 0x01, 0x4d, 0x55, 0x04]),
  data: new Buffer.from(
    "63686F6F73652E75726C2E636F6D2F6E7461673432343F653D303030303030303030303030303030303030303030303030303030303030303026633D3030303030303030303030303030303000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000080000000000000000000000000000000",
    "hex"
  ),
  cmd: new Buffer.from([0x00, 0xd6, 0x00, 0x00, 0x51]),
};

module.exports.settingsArgs = {
  cla: new Buffer.from("90", "hex"),
  cmd: new Buffer.from("5F", "hex"),
  header: new Buffer.from("02", "hex"),
  emptyP: new Buffer.from("0000", "hex"),
  lc: null,
  first: new Buffer.from("A55A", "hex"),
  cmdCntr: new Buffer.from("0000", "hex"),
  extraZeros: new Buffer.from("0000000000000000", "hex"),
  data: new Buffer.from("4000E0C1F1212e000041000041000080", "hex"),
  end: new Buffer.from("00", "hex"),
};


module.exports.writeArgs = {
  cla: new Buffer.from("90", "hex"),
  cmd: new Buffer.from("8D", "hex"),
  header: new Buffer.from("02000000980000", "hex"),
  lc: null,
  emptyP: new Buffer.from("0000", "hex"),
  first: new Buffer.from("A55A", "hex"),
  cmdCntr: new Buffer.from("0000", "hex"),
  extraZeros: new Buffer.from("0000000000000000", "hex"),
  end: new Buffer.from("00", "hex"),
};


//helper to decrypt response
function decryption(res, key, iv) {
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  decipher.setAutoPadding(false);
  const decrypted = Buffer.concat([
    decipher.update(res.subarray(0, res.length - 2)),
    decipher.final(),
  ]);
  return decrypted;
}

//helper to rotate bytes left by 1
function rotate_left(decrypted) {
  const rotate = Buffer.concat([
    decrypted.subarray(1, decrypted.length),
    decrypted.subarray(0, 1),
  ]);
  return rotate;
}

//helper to rotate bytes to the right by 1
function rotate_right(decrypted) {
  const rotate = Buffer.concat([
    decrypted.subarray(decrypted.length - 1, decrypted.length),
    decrypted.subarray(0, decrypted.length - 1),
  ]);
  return rotate;
}

//helper to xor two hexs
function xor(a, b) {
  var res = [];
  if (a.length > b.length) {
    for (var i = 0; i < b.length; i++) {
      res.push(a[i] ^ b[i]);
    }
  } else {
    for (var j = 0; j < a.length; j++) {
      res.push(a[j] ^ b[j]);
    }
  }
  console.log(new Buffer.from(res));
  return new Buffer.from(res);
}

//helper for generating an SV
function generateSV(prefix, rndA, rndB) {
  let sv = prefix;
  sv = Buffer.concat([sv, rndA.subarray(rndA.length - 16, rndA.length - 14)]);
  sv = Buffer.concat([
    sv,
    xor(
      rndA.subarray(rndA.length - 14, rndA.length - 8),
      rndB.subarray(rndB.length - 16, rndB.length - 10)
    ),
  ]);
  sv = Buffer.concat([sv, rndB.subarray(rndB.length - 10, rndB.length)]);
  sv = Buffer.concat([sv, rndA.subarray(rndA.length - 8, rndA.length)]);
  return sv;
}

//helper for separating response into useable data
function parseAuth(decrypted) {
  program.store.ti = decrypted.subarray(0, 4);
  return {
    rndA: rotate_right(decrypted.subarray(4, 20)),
    pdCap1: decrypted.subarray(20, 26),
    pdCap2: decrypted.subarray(26, 32),
  };
}

//helper that generates a CMAC based on a key and data
function getCMAC(key, data) {
  return aesCmac(key, data, { returnAsBuffer: true });
}

//helper for truncating CMAC data
function truncate(data) {
  let t = new Buffer.from("", "hex");
  for (let i = 1; i < data.length; i += 2) {
    t = Buffer.concat([t, data.slice(i, i + 1)]);
  }
  return t;
}

module.exports.setRNDA = function (data) {
  program.store.rndA = data;
};

//6.1 Preps the Reader
module.exports.activateAntennaCMD = new Buffer.from([
  0xff, 0x00, 0x00, 0x00, 0x04, 0xd4, 0x32, 0x01, 0x01,
]);

module.exports.setupReaderCMD = new Buffer.from([0xff, 0x00, 0x51, 0x06, 0x00]);

//6.2 Future ECDSA verification needed
module.exports.getOrigSigCMD = new Buffer.from([
  0x90, 0x3c, 0x00, 0x00, 0x01, 0x00, 0x00,
]);

//6.3 Change the mode to NDEF
//Response should be 9000
module.exports.selectNDEFAppCMD = new Buffer.from([
  0x00, 0xa4, 0x04, 0x0c, 0x07, 0xd2, 0x76, 0x00, 0x00, 0x85, 0x01, 0x01, 0x00,
]);
module.exports.selectNDEFFolderCMD = new Buffer.from([
  0x00, 0xa4, 0x00, 0x0c, 0x02, 0xe1, 0x04, 0x00,
]);

//6.5 Get Version

//PR Response
module.exports.getVersionCMD1 = new Buffer.from([0x90, 0x60, 0x00, 0x00, 0x00]);

//PR Response
module.exports.getVersionCMD2 = new Buffer.from([0x90, 0xaf, 0x00, 0x00, 0x00]);

//PR Response
module.exports.getVersionCMD3 = new Buffer.from([0x90, 0xaf, 0x00, 0x00, 0x00]);


module.exports.getFileSettingsCMD = new Buffer.from("90F50000010200", "hex");


//6.6 Auth First

//Run Response through AuthEV2 with default key
module.exports.authFirstCMD1 = new Buffer.from([
  0x90, 0x71, 0x00, 0x00, 0x02, 0x00, 0x00, 0x00,
]);

//6.10
module.exports.authFirstCMD3 = new Buffer.from("9071000002030000", "hex");

//6.11
module.exports.isoSelectCMD = new Buffer.from("00A4000C02E10500", "hex");

//6.13
module.exports.isoSelectCCCMD = new Buffer.from(
  "00A4040C07D276000085010100",
  "hex"
);

module.exports.authNonFirstCMD = new Buffer.from("90770000010000", "hex");

module.exports.authEV2 = function (res, key, iv) {
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  const decipher = crypto.createDecipheriv(algorithm, key, iv);
  decipher.setAutoPadding(false);
  cipher.setAutoPadding(false);
  const decrypted = Buffer.concat([
    decipher.update(res.subarray(0, res.length - 2)),
    decipher.final(),
  ]);

  rndB = rotate_left(decrypted);
  program.store.rndB = rndB;
  const prepEnc = Buffer.concat([program.store.rndA, rotate_left(decrypted)]);
  const encryptRnd = Buffer.concat([cipher.update(prepEnc), cipher.final()]);
  const cmd = new Buffer.from([0x90, 0xaf, 0x00, 0x00, 0x20]);
  const prepCmd = Buffer.concat([cmd, encryptRnd]);
  const end = new Buffer.from([0x00]);
  const fullCmd = Buffer.concat([prepCmd, end]);

  return fullCmd;
};

module.exports.setData = function (rApdu) {
  let authRes = parseAuth(decryption(rApdu, this.defaultKey, this.defaultIV));
  //6.6 S24 Verify Rnda
  if (program.store.rndA.compare(authRes.rndA) === 0) {
    console.log("Verified MAC");
  } else {
    return console.error();
  }
  //6.6 S25 SV1 / SV2
  const sv1 = generateSV(prefixSV1, authRes.rndA, program.store.rndB);
  const sv2 = generateSV(prefixSV2, authRes.rndA, program.store.rndB);
  //6.6 S27 Enc Sesh Key

  program.store.encSeshKey = getCMAC(this.defaultKey, sv1);
  program.store.cmacSeshKey = getCMAC(this.defaultKey, sv2);
};

function generateNDEFData(ndef) {
  return Buffer.concat([ndef.len, ndef.header, ndef.data]);
}

module.exports.changeFileSettingsCMD = function (settingsArgs) {
  var ivc = Buffer.concat([
    settingsArgs.first,
    program.store.ti,
    settingsArgs.cmdCntr,
    settingsArgs.extraZeros,
  ]);
  const cipher1 = crypto.createCipheriv(
    algorithm,
    program.store.encSeshKey,
    this.defaultIV
  );
  cipher1.setAutoPadding(false);
  ivc = Buffer.concat([cipher1.update(ivc), cipher1.final()]);
  const cipher2 = crypto.createCipheriv(algorithm, program.store.encSeshKey, ivc);
  cipher2.setAutoPadding(false);
  var encSettings = Buffer.concat([
    cipher2.update(settingsArgs.data),
    cipher2.final(),
  ]);
  let cmd = Buffer.concat([
    settingsArgs.cmd,
    settingsArgs.cmdCntr,
    program.store.ti,
    settingsArgs.header,
    encSettings
  ]); //12
  let macT = truncate(getCMAC(program.store.cmacSeshKey, cmd));
  var size = settingsArgs.header.length + encSettings.length + macT.length;
  settingsArgs.lc = new Buffer.from(size.toString(16), "hex");
  return Buffer.concat([
    settingsArgs.cla,
    settingsArgs.cmd,
    settingsArgs.emptyP,
    settingsArgs.lc,
    settingsArgs.header,
    encSettings,
    macT,
    settingsArgs.end,
  ]);
};

module.exports.writeNDEF = function (writeArgs, ndef) {
  let ivc = Buffer.concat([
    writeArgs.first,
    program.store.ti,
    writeArgs.cmdCntr,
    writeArgs.extraZeros,
  ]);
  const cipher1 = crypto.createCipheriv(
    algorithm,
    program.store.encSeshKey,
    this.defaultIV
  );
  cipher1.setAutoPadding(false);
  ivc = Buffer.concat([cipher1.update(ivc), cipher1.final()]);
  const cipher2 = crypto.createCipheriv(algorithm, program.store.encSeshKey, ivc);
  cipher2.setAutoPadding(false);
  let encNdef = Buffer.concat([
    cipher2.update(generateNDEFData(ndef)),
    cipher2.final(),
  ]);
  let cmd = Buffer.concat([
    writeArgs.cmd,
    writeArgs.cmdCntr,
    program.store.ti,
    writeArgs.header,
    encNdef,
  ]); //12
  let macT = truncate(getCMAC(program.store.cmacSeshKey, cmd));
  program.macT = macT
  var size = writeArgs.header.length + encNdef.length + macT.length;
  writeArgs.lc = new Buffer.from(size.toString(16), "hex");
  return Buffer.concat([
    writeArgs.cla,
    writeArgs.cmd,
    writeArgs.emptyP,
    writeArgs.lc,
    writeArgs.header,
    encNdef,
    macT,
    writeArgs.end,
  ]);
};

///SET CONFIGURATION COMM -> 5C
