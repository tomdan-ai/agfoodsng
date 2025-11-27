import React, { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { Truck, Loader2, Package, MapPin, CheckCircle } from 'lucide-react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import SupplyChainTraceability from '../contracts/SupplyChainTraceability.json';
import { CONTRACT_ADDRESS } from '../contracts/address';

const DISTRIBUTOR_ROLE = 3;

export default function DistributorDashboard() {
    const { address, isConnected } = useAccount();
    const [activeTab, setActiveTab] = useState('ready');

    // Form States
    const [distributorProfile, setDistributorProfile] = useState({
        companyName: '',
        storageType: '',
        shipmentType: ''
    });

    const [trackingId, setTrackingId] = useState('');
    const [selectedBatch, setSelectedBatch] = useState(null);

    // Contract Reads
    const { data: userRole } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'getUserRole',
        args: [address],
    });

    const { data: profileData } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'distributorProfiles',
        args: [address],
    });

    const { data: processedBatches, refetch: refetchProcessed } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'getProcessedBatchesForShipping',
    });

    // Since there's no direct "getShippedBatches" function, we might need to filter from all batches or rely on events/graph.
    // For simplicity in this MVP without The Graph, we will just show the processed ones ready for shipping.
    // To show shipped/delivered, we'd need to fetch all batches and filter, which is inefficient but okay for small scale.
    // Or we can add a function to contract, but I can't modify contract.
    // I'll use getAllBatches and filter client side for now (assuming low volume).
    const { data: allBatchesIds } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'getAllBatches',
    });

    // Contract Writes
    const { writeContract, data: hash, isPending } = useWriteContract();
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    useEffect(() => {
        if (isSuccess) {
            refetchProcessed();
            setSelectedBatch(null);
            setTrackingId('');
        }
    }, [isSuccess, refetchProcessed]);

    const handleRegister = async (e) => {
        e.preventDefault();
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: SupplyChainTraceability,
            functionName: 'registerUser',
            args: [DISTRIBUTOR_ROLE, distributorProfile.companyName],
        });
    };

    const handleCreateProfile = async (e) => {
        e.preventDefault();
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: SupplyChainTraceability,
            functionName: 'createDistributorProfile',
            args: [
                distributorProfile.companyName,
                distributorProfile.storageType,
                distributorProfile.shipmentType
            ],
        });
    };

    const handleShipBatch = async (e) => {
        e.preventDefault();
        if (!selectedBatch) return;
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: SupplyChainTraceability,
            functionName: 'shipBatch',
            args: [selectedBatch, trackingId],
        });
    };

    const handleMarkDelivered = async (batchId) => {
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: SupplyChainTraceability,
            functionName: 'markDelivered',
            args: [batchId],
        });
    };

    if (!isConnected) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <Truck className="h-16 w-16 text-gray-300 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Connect Wallet to Access Distributor Dashboard</h2>
                <ConnectButton />
            </div>
        );
    }

    if (userRole === 0) {
        return (
            <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="text-center mb-6">
                    <div className="bg-blue-100 p-3 rounded-full w-fit mx-auto mb-4">
                        <Truck className="h-8 w-8 text-blue-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Register as Distributor</h2>
                    <p className="text-gray-500 mt-2">Create your account to manage logistics.</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                            value={distributorProfile.companyName}
                            onChange={(e) => setDistributorProfile({ ...distributorProfile, companyName: e.target.value })}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isPending || isConfirming}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                        {isPending || isConfirming ? <Loader2 className="animate-spin h-5 w-5" /> : 'Register'}
                    </button>
                </form>
            </div>
        );
    }

    const hasProfile = profileData && profileData[0] !== '';

    if (!hasProfile) {
        return (
            <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">Complete Company Profile</h2>
                    <p className="text-gray-500 mt-2">Tell us about your logistics capabilities.</p>
                </div>

                <form onSubmit={handleCreateProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Company Name</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={distributorProfile.companyName}
                                onChange={(e) => setDistributorProfile({ ...distributorProfile, companyName: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Storage Type</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={distributorProfile.storageType}
                                onChange={(e) => setDistributorProfile({ ...distributorProfile, storageType: e.target.value })}
                                placeholder="e.g. Cold Storage"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Shipment Type</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={distributorProfile.shipmentType}
                                onChange={(e) => setDistributorProfile({ ...distributorProfile, shipmentType: e.target.value })}
                                placeholder="e.g. Refrigerated Truck"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={isPending || isConfirming}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                        {isPending || isConfirming ? <Loader2 className="animate-spin h-5 w-5" /> : 'Create Profile'}
                    </button>
                </form>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Distributor Dashboard</h1>
                    <p className="text-gray-500">Company: {profileData?.[0]}</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setActiveTab('ready')}
                        className={`px-4 py-2 rounded-lg transition-colors ${activeTab === 'ready' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                    >
                        Ready to Ship
                    </button>
                    <button
                        onClick={() => setActiveTab('active')}
                        className={`px-4 py-2 rounded-lg transition-colors ${activeTab === 'active' ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                    >
                        Active Shipments
                    </button>
                </div>
            </div>

            {selectedBatch && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl p-6 max-w-md w-full">
                        <h3 className="text-xl font-bold mb-4">Ship Batch #{selectedBatch.toString()}</h3>
                        <form onSubmit={handleShipBatch} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tracking ID</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={trackingId}
                                    onChange={(e) => setTrackingId(e.target.value)}
                                    placeholder="Enter Tracking ID"
                                />
                            </div>
                            <div className="flex gap-3">
                                <button
                                    type="button"
                                    onClick={() => setSelectedBatch(null)}
                                    className="flex-1 px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={isPending || isConfirming}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center justify-center gap-2"
                                >
                                    {isPending || isConfirming ? <Loader2 className="animate-spin h-4 w-4" /> : 'Confirm Shipment'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeTab === 'ready' ? (
                    processedBatches && processedBatches.length > 0 ? (
                        processedBatches.map((batchId) => (
                            <BatchCard
                                key={batchId.toString()}
                                batchId={batchId}
                                onShip={() => setSelectedBatch(batchId)}
                            />
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12 text-gray-500">
                            No batches ready for shipping.
                        </div>
                    )
                ) : (
                    <ActiveShipmentsList
                        allBatchesIds={allBatchesIds}
                        distributorAddress={address}
                        onDeliver={handleMarkDelivered}
                        isProcessing={isPending || isConfirming}
                    />
                )}
            </div>
        </div>
    );
}

function BatchCard({ batchId, onShip }) {
    const { data: batchData } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'batches',
        args: [batchId],
    });

    if (!batchData) return <div className="animate-pulse bg-gray-100 h-48 rounded-xl"></div>;

    const batch = {
        batchId: batchData[0],
        farmer: batchData[1],
        plantainType: batchData[2],
        batchName: batchData[3],
        harvestSize: batchData[4],
        harvestTime: batchData[5],
        processor: batchData[6],
        processedTime: batchData[7],
        distributor: batchData[8],
        shippedTime: batchData[9],
        deliveredTime: batchData[10],
        trackingId: batchData[11],
        status: batchData[12]
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="font-semibold text-gray-900">{batch.batchName}</h3>
                    <p className="text-sm text-gray-500">ID: #{batch.batchId.toString()}</p>
                </div>
                <div className="bg-orange-100 p-2 rounded-full">
                    <Package className="h-5 w-5 text-orange-600" />
                </div>
            </div>

            <div className="space-y-2 text-sm text-gray-600 mb-6">
                <div className="flex justify-between">
                    <span>Type:</span>
                    <span className="font-medium">{batch.plantainType}</span>
                </div>
                <div className="flex justify-between">
                    <span>Processed:</span>
                    <span className="font-medium">{new Date(Number(batch.processedTime) * 1000).toLocaleDateString()}</span>
                </div>
            </div>

            <button
                onClick={onShip}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
                <Truck className="h-4 w-4" />
                Ship Batch
            </button>
        </div>
    );
}

function ActiveShipmentsList({ allBatchesIds, distributorAddress, onDeliver, isProcessing }) {
    // This is a bit inefficient but works for MVP. In prod use The Graph.
    if (!allBatchesIds) return <div className="col-span-full text-center py-12"><Loader2 className="animate-spin h-8 w-8 mx-auto text-blue-600" /></div>;

    return (
        <>
            {allBatchesIds.map((batchId) => (
                <ActiveShipmentCard
                    key={batchId.toString()}
                    batchId={batchId}
                    distributorAddress={distributorAddress}
                    onDeliver={onDeliver}
                    isProcessing={isProcessing}
                />
            ))}
        </>
    );
}

function ActiveShipmentCard({ batchId, distributorAddress, onDeliver, isProcessing }) {
    const { data: batchData } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'batches',
        args: [batchId],
    });

    if (!batchData) return null;

    const batch = {
        batchId: batchData[0],
        farmer: batchData[1],
        plantainType: batchData[2],
        batchName: batchData[3],
        harvestSize: batchData[4],
        harvestTime: batchData[5],
        processor: batchData[6],
        processedTime: batchData[7],
        distributor: batchData[8],
        shippedTime: batchData[9],
        deliveredTime: batchData[10],
        trackingId: batchData[11],
        status: batchData[12]
    };

    // Filter: Must be my shipment and status Shipping (3) or Delivered (4)
    if (batch.distributor !== distributorAddress || batch.status < 3) return null;

    const isDelivered = batch.status === 4;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="font-semibold text-gray-900">{batch.batchName}</h3>
                    <p className="text-sm text-gray-500">Tracking: {batch.trackingId}</p>
                </div>
                <div className={`p-2 rounded-full ${isDelivered ? 'bg-green-100' : 'bg-blue-100'}`}>
                    {isDelivered ? <CheckCircle className="h-5 w-5 text-green-600" /> : <Truck className="h-5 w-5 text-blue-600" />}
                </div>
            </div>

            <div className="space-y-2 text-sm text-gray-600 mb-6">
                <div className="flex justify-between">
                    <span>Shipped:</span>
                    <span className="font-medium">{new Date(Number(batch.shippedTime) * 1000).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                    <span>Status:</span>
                    <span className={`font-medium ${isDelivered ? 'text-green-600' : 'text-blue-600'}`}>
                        {isDelivered ? 'Delivered' : 'In Transit'}
                    </span>
                </div>
            </div>

            {!isDelivered && (
                <button
                    onClick={() => onDeliver(batchId)}
                    disabled={isProcessing}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                    {isProcessing ? <Loader2 className="animate-spin h-4 w-4" /> : 'Mark Delivered'}
                </button>
            )}
        </div>
    );
}
