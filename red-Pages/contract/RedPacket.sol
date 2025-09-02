pragma solidity ^0.8.19;


contract RedPacket{
    struct RedPacketInfo {
        address creator;//发红包者
        uint256 totalAmount;//总金额
        uint256 remainAmount;//剩余金额
        uint256 totalCount; //红包个数
        uint256 remainCount; //剩余个数
        string message; //红包祝福语
        mapping(address => uint256) claimed;//已领取金额
    }
    //红包ID
    uint256 public nextPacketID = 1;
    mapping(uint256=>RedPacketInfo) public packets;

    //创建红包
    event RedPacketCreated(uint256 indexed packetID, address indexed sender, uint256 amount, uint256 count, string message);
    //抢红包
    event RedPacketClaimed(address indexed claimer, uint256 indexed packetID, uint256 amount);

    function createPacket(uint256 count, string memory message) external payable returns (uint256) { 
        require(count > 0, "count must > 0");
        require(msg.value > 0, "amount must > 0");
        uint256 packetID = nextPacketID++;
        RedPacketInfo storage packet = packets[packetID];
        packet.creator = msg.sender;
        packet.totalAmount = msg.value;
        packet.remainAmount = msg.value;
        packet.totalCount = count;
        packet.remainCount = count;
        packet.message = message;
        
        emit RedPacketCreated(packetID, msg.sender, msg.value, count, message);
        return packetID;
    }
    function claimPacket(uint256 packetID) external returns (uint256) {
        RedPacketInfo storage packet = packets[packetID];
        require(packet.remainCount > 0, "no more packets");
        require(packet.remainAmount > 0, "no more amount");
        require(packet.claimed[msg.sender] == 0, "already claimed");
        uint256 amount;
        if(packet.remainCount == 1) {
            amount = packet.remainAmount; //最后一个红包，全部金额
        }else{
            uint256 random = uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender,packetID)))% (packet.remainAmount / 2);
            amount = random + 1 ;
        }


        (bool success, ) = payable(msg.sender).call{value:amount}("");
        require(success, "Failed to send Ether");
        packet.remainAmount -= amount;
        packet.remainCount --;
        packet.claimed[msg.sender] = amount;
        emit RedPacketClaimed(msg.sender, packetID, amount);
        return amount;
    }
    function getPacketInfo(uint256 packetID) external view returns (
        uint256 remainAmount,
        uint256 remainCount,
        uint256 totalAmount,
        uint256 totalCount,
        address creator,
        string memory message
    ) {
        RedPacketInfo storage packet = packets[packetID];
        return (
            packet.remainAmount,
            packet.remainCount,
            packet.totalAmount,
            packet.totalCount,
            packet.creator,
            packet.message
        );
    }
    //查询领取金额
    function getClaimed(uint256 _packetID, address _claimer)external view returns (uint256){
        RedPacketInfo storage packet = packets[_packetID];
        uint256 amount = packet.claimed[_claimer];
        return amount;
    }

}