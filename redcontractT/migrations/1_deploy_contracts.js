const refPacket = artifacts.require("RedPacket");

module.exports = async function (deployer) {
  deployer.deploy(refPacket);
};
