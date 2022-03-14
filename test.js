const pro = require("./procedures")

writeArgs = {
    cla: new Buffer.from("90", "hex"),
    cmd: new Buffer.from("8D", "hex"),
    header: new Buffer.from("02000000800000", "hex"),
    lc: null,
    emptyP: new Buffer.from("0000", "hex"),
    first: new Buffer.from("A55A", "hex"),
    cmdCntr: new Buffer.from("0000", "hex"),
    extraZeros: new Buffer.from("0000000000000000", "hex"),
    end: new Buffer.from("00", "hex")
}

ndef = {
    len: new Buffer.from([0x00, 0x51]),
    header: new Buffer.from([0xD1, 0x01, 0x4D, 0x55, 0x04]),
    data: new Buffer.from("63686F6F73652E75726C2E636F6D2F6E7461673432343F653D303030303030303030303030303030303030303030303030303030303030303026633D3030303030303030303030303030303000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000080000000000000000000000000000000", "hex"),
    cmd: new Buffer.from([0x00, 0xD6, 0x00, 0x00, 0x51])    
}

const settingsArgs = {
    cla: new Buffer.from("90", "hex"),
    cmd: new Buffer.from("5F", "hex"),
    header: new Buffer.from("02", "hex"),
    emptyP: new Buffer.from("0000", "hex"),
    lc: null,
    first: new Buffer.from("A55A", "hex"),
    cmdCntr: new Buffer.from("0100", "hex"),
    extraZeros: new Buffer.from("0000000000000000", "hex"),
    data: new Buffer.from("4000E0C1F12120000043000043000080", "hex"),
    end: new Buffer.from("00", "hex"),
  };

console.log(pro.changeFileSettingsCMD(settingsArgs));

/** 
let correct = new Buffer.from("908D00009F02000000800000421C73A27D827658AF481FDFF20A5025B559D0E3AA21E58D347F343CFFC768BFE596C706BC00F2176781D4B0242642A0FF5A42C461AAF894D9A1284B8C76BCFA658ACD40555D362E08DB15CF421B51283F9064BCBE20E96CAE545B407C9D651A3315B27373772E5DA2367D2064AE054AF996C6F1F669170FA88CE8C4E3A4A7BBBEF0FD971FF532C3A802AF745660F2B4D1D9A8499661EBF300", "hex")

let answer = a.writeNDEF(writeArgs, ndef)

if (answer.compare(correct) == 0) {
    console.log("GOOD!")
    console.log(answer.length)
} else {
    console.log("Wrong")
    console.log(a.writeNDEF(writeArgs, ndef).toString('hex').match(/../g).join(' '))
}
*/