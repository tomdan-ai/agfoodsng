// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract SupplyChainTraceability {
    
    enum Role { None, Farmer, Processor, Distributor, Consumer }
    enum BatchStatus { Created, Processing, Processed, Shipping, Delivered }
    
    struct User {
        address userAddress;
        Role role;
        string name;
        bool isRegistered;
    }
    
    struct FarmProfile {
        string farmName;
        string farmType;
        uint256 farmSize;
        string plantainVariety;
    }
    
    struct ProcessorProfile {
        string facilityName;
        string facilityType;
        string flourType;
    }
    
    struct DistributorProfile {
        string companyName;
        string storageType;
        string shipmentType;
    }
    
    struct Batch {
        uint256 batchId;
        address farmer;
        string plantainType;
        string batchName;
        uint256 harvestTime;
        uint256 harvestSize;
        BatchStatus status;
        address processor;
        address distributor;
        uint256 processedTime;
        uint256 shippedTime;
        string trackingId;
        bool exists;
    }
    
    // State variables
    mapping(address => User) public users;
    mapping(address => FarmProfile) public farmProfiles;
    mapping(address => ProcessorProfile) public processorProfiles;
    mapping(address => DistributorProfile) public distributorProfiles;
    mapping(uint256 => Batch) public batches;
    mapping(string => uint256) public trackingIdToBatch;
    
    uint256 public batchCounter;
    address[] public registeredUsers;
    
    // Events
    event UserRegistered(address indexed user, Role role, string name);
    event BatchCreated(uint256 indexed batchId, address indexed farmer, string batchName);
    event BatchProcessed(uint256 indexed batchId, address indexed processor);
    event BatchShipped(uint256 indexed batchId, address indexed distributor, string trackingId);
    event BatchDelivered(uint256 indexed batchId);
    
    // Modifiers
    modifier onlyRole(Role _role) {
        require(users[msg.sender].role == _role, "Unauthorized role");
        _;
    }
    
    modifier batchExists(uint256 _batchId) {
        require(batches[_batchId].exists, "Batch does not exist");
        _;
    }
    
    // User Registration
    function registerUser(Role _role, string memory _name) external {
        require(_role != Role.None, "Invalid role");
        require(!users[msg.sender].isRegistered, "User already registered");
        
        users[msg.sender] = User({
            userAddress: msg.sender,
            role: _role,
            name: _name,
            isRegistered: true
        });
        
        registeredUsers.push(msg.sender);
        emit UserRegistered(msg.sender, _role, _name);
    }
    
    // Farmer Functions
    function createFarmProfile(
        string memory _farmName,
        string memory _farmType,
        uint256 _farmSize,
        string memory _plantainVariety
    ) external onlyRole(Role.Farmer) {
        farmProfiles[msg.sender] = FarmProfile({
            farmName: _farmName,
            farmType: _farmType,
            farmSize: _farmSize,
            plantainVariety: _plantainVariety
        });
    }
    
    function createBatch(
        string memory _plantainType,
        string memory _batchName,
        uint256 _harvestSize
    ) external onlyRole(Role.Farmer) returns (uint256) {
        batchCounter++;
        
        batches[batchCounter] = Batch({
            batchId: batchCounter,
            farmer: msg.sender,
            plantainType: _plantainType,
            batchName: _batchName,
            harvestTime: block.timestamp,
            harvestSize: _harvestSize,
            status: BatchStatus.Created,
            processor: address(0),
            distributor: address(0),
            processedTime: 0,
            shippedTime: 0,
            trackingId: "",
            exists: true
        });
        
        emit BatchCreated(batchCounter, msg.sender, _batchName);
        return batchCounter;
    }
    
    // Processor Functions
    function createProcessorProfile(
        string memory _facilityName,
        string memory _facilityType,
        string memory _flourType
    ) external onlyRole(Role.Processor) {
        processorProfiles[msg.sender] = ProcessorProfile({
            facilityName: _facilityName,
            facilityType: _facilityType,
            flourType: _flourType
        });
    }
    
    function processBatch(uint256 _batchId) external onlyRole(Role.Processor) batchExists(_batchId) {
        Batch storage batch = batches[_batchId];
        require(batch.status == BatchStatus.Created, "Batch already processed");
        
        batch.processor = msg.sender;
        batch.status = BatchStatus.Processed;
        batch.processedTime = block.timestamp;
        
        emit BatchProcessed(_batchId, msg.sender);
    }
    
    // Distributor Functions
    function createDistributorProfile(
        string memory _companyName,
        string memory _storageType,
        string memory _shipmentType
    ) external onlyRole(Role.Distributor) {
        distributorProfiles[msg.sender] = DistributorProfile({
            companyName: _companyName,
            storageType: _storageType,
            shipmentType: _shipmentType
        });
    }
    
    function shipBatch(uint256 _batchId, string memory _trackingId) 
        external 
        onlyRole(Role.Distributor) 
        batchExists(_batchId) 
    {
        Batch storage batch = batches[_batchId];
        require(batch.status == BatchStatus.Processed, "Batch not ready for shipping");
        require(bytes(_trackingId).length > 0, "Tracking ID required");
        
        batch.distributor = msg.sender;
        batch.status = BatchStatus.Shipping;
        batch.shippedTime = block.timestamp;
        batch.trackingId = _trackingId;
        
        trackingIdToBatch[_trackingId] = _batchId;
        
        emit BatchShipped(_batchId, msg.sender, _trackingId);
    }
    
    function markDelivered(uint256 _batchId) external onlyRole(Role.Distributor) batchExists(_batchId) {
        Batch storage batch = batches[_batchId];
        require(batch.distributor == msg.sender, "Not the distributor of this batch");
        require(batch.status == BatchStatus.Shipping, "Batch not in shipping");
        
        batch.status = BatchStatus.Delivered;
        emit BatchDelivered(_batchId);
    }
    
    // Consumer/Public View Functions
    function getBatchByTrackingId(string memory _trackingId) external view returns (Batch memory) {
        uint256 batchId = trackingIdToBatch[_trackingId];
        require(batches[batchId].exists, "Invalid tracking ID");
        return batches[batchId];
    }
    
    function getFullTraceability(uint256 _batchId) 
        external 
        view 
        batchExists(_batchId) 
        returns (
            Batch memory batch,
            FarmProfile memory farm,
            ProcessorProfile memory processor,
            DistributorProfile memory distributor
        ) 
    {
        batch = batches[_batchId];
        farm = farmProfiles[batch.farmer];
        
        if (batch.processor != address(0)) {
            processor = processorProfiles[batch.processor];
        }
        
        if (batch.distributor != address(0)) {
            distributor = distributorProfiles[batch.distributor];
        }
        
        return (batch, farm, processor, distributor);
    }
    
    function getUserRole(address _user) external view returns (Role) {
        return users[_user].role;
    }
    
    function getAllBatches() external view returns (uint256[] memory) {
        uint256[] memory allBatchIds = new uint256[](batchCounter);
        for (uint256 i = 1; i <= batchCounter; i++) {
            allBatchIds[i - 1] = i;
        }
        return allBatchIds;
    }
    
    function getBatchesByFarmer(address _farmer) external view returns (uint256[] memory) {
        uint256 count = 0;
        for (uint256 i = 1; i <= batchCounter; i++) {
            if (batches[i].farmer == _farmer) {
                count++;
            }
        }
        
        uint256[] memory farmerBatches = new uint256[](count);
        uint256 index = 0;
        for (uint256 i = 1; i <= batchCounter; i++) {
            if (batches[i].farmer == _farmer) {
                farmerBatches[index] = i;
                index++;
            }
        }
        
        return farmerBatches;
    }
    
    function getAvailableBatchesForProcessing() external view returns (uint256[] memory) {
        uint256 count = 0;
        for (uint256 i = 1; i <= batchCounter; i++) {
            if (batches[i].status == BatchStatus.Created) {
                count++;
            }
        }
        
        uint256[] memory availableBatches = new uint256[](count);
        uint256 index = 0;
        for (uint256 i = 1; i <= batchCounter; i++) {
            if (batches[i].status == BatchStatus.Created) {
                availableBatches[index] = i;
                index++;
            }
        }
        
        return availableBatches;
    }
    
    function getProcessedBatchesForShipping() external view returns (uint256[] memory) {
        uint256 count = 0;
        for (uint256 i = 1; i <= batchCounter; i++) {
            if (batches[i].status == BatchStatus.Processed) {
                count++;
            }
        }
        
        uint256[] memory processedBatches = new uint256[](count);
        uint256 index = 0;
        for (uint256 i = 1; i <= batchCounter; i++) {
            if (batches[i].status == BatchStatus.Processed) {
                processedBatches[index] = i;
                index++;
            }
        }
        
        return processedBatches;
    }
}
