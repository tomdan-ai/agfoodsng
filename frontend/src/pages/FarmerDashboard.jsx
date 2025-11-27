import React, { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { parseEther } from 'viem';
import { Tractor, Plus, Sprout, ClipboardList, Loader2 } from 'lucide-react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import SupplyChainTraceability from '../contracts/SupplyChainTraceability.json';
import { CONTRACT_ADDRESS } from '../contracts/address';

const FARMER_ROLE = 1;

export default function FarmerDashboard() {
    const { address, isConnected } = useAccount();
    const [activeTab, setActiveTab] = useState('batches');

    // Form States
    const [farmProfile, setFarmProfile] = useState({
        farmName: '',
        farmType: '',
        farmSize: '',
        plantainVariety: ''
    });

    const [newBatch, setNewBatch] = useState({
        plantainType: '',
        batchName: '',
        harvestSize: ''
    });

    // Contract Reads
    const { data: userRole } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'getUserRole',
        args: [address],
    });

    const { data: farmProfileData } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'farmProfiles',
        args: [address],
    });

    const { data: farmerBatches, refetch: refetchBatches } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'getBatchesByFarmer',
        args: [address],
    });

    // Contract Writes
    const { writeContract, data: hash, isPending } = useWriteContract();
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    useEffect(() => {
        if (isSuccess) {
            refetchBatches();
            // Reset forms if needed
        }
    }, [isSuccess, refetchBatches]);

    const handleRegister = async (e) => {
        e.preventDefault();
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: SupplyChainTraceability,
            functionName: 'registerUser',
            args: [FARMER_ROLE, farmProfile.farmName], // Using farm name as user name for simplicity
        });
    };

    const handleCreateProfile = async (e) => {
        e.preventDefault();
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: SupplyChainTraceability,
            functionName: 'createFarmProfile',
            args: [
                farmProfile.farmName,
                farmProfile.farmType,
                BigInt(farmProfile.farmSize),
                farmProfile.plantainVariety
            ],
        });
    };

    const handleCreateBatch = async (e) => {
        e.preventDefault();
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: SupplyChainTraceability,
            functionName: 'createBatch',
            args: [
                newBatch.plantainType,
                newBatch.batchName,
                BigInt(newBatch.harvestSize)
            ],
        });
    };

    if (!isConnected) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <Tractor className="h-16 w-16 text-gray-300 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Connect Wallet to Access Farmer Dashboard</h2>
                <ConnectButton />
            </div>
        );
    }

    // Check if registered (Role 0 is None, 1 is Farmer)
    if (userRole === 0) {
        return (
            <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="text-center mb-6">
                    <div className="bg-green-100 p-3 rounded-full w-fit mx-auto mb-4">
                        <Tractor className="h-8 w-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Register as Farmer</h2>
                    <p className="text-gray-500 mt-2">Create your account to start logging harvests.</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                            value={farmProfile.farmName}
                            onChange={(e) => setFarmProfile({ ...farmProfile, farmName: e.target.value })}
                            placeholder="Your Name"
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isPending || isConfirming}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                        {isPending || isConfirming ? <Loader2 className="animate-spin h-5 w-5" /> : 'Register'}
                    </button>
                </form>
            </div>
        );
    }

    // Check if profile exists (simple check if farmName is set)
    const hasProfile = farmProfileData && farmProfileData[0] !== '';

    if (!hasProfile) {
        return (
            <div className="max-w-2xl mx-auto mt-10 p-6 bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-gray-900">Complete Farm Profile</h2>
                    <p className="text-gray-500 mt-2">Tell us about your farm operations.</p>
                </div>

                <form onSubmit={handleCreateProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Farm Name</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                                value={farmProfile.farmName}
                                onChange={(e) => setFarmProfile({ ...farmProfile, farmName: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Farm Type</label>
                            <select
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                                value={farmProfile.farmType}
                                onChange={(e) => setFarmProfile({ ...farmProfile, farmType: e.target.value })}
                            >
                                <option value="">Select Type</option>
                                <option value="Organic">Organic</option>
                                <option value="Conventional">Conventional</option>
                                <option value="Hydroponic">Hydroponic</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Farm Size (Acres)</label>
                            <input
                                type="number"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                                value={farmProfile.farmSize}
                                onChange={(e) => setFarmProfile({ ...farmProfile, farmSize: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Plantain Variety</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                                value={farmProfile.plantainVariety}
                                onChange={(e) => setFarmProfile({ ...farmProfile, plantainVariety: e.target.value })}
                                placeholder="e.g. French Horn"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={isPending || isConfirming}
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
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
                    <h1 className="text-2xl font-bold text-gray-900">Farmer Dashboard</h1>
                    <p className="text-gray-500">Welcome back, {farmProfileData?.[0]}</p>
                </div>
                <button
                    onClick={() => setActiveTab(activeTab === 'create' ? 'batches' : 'create')}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                    {activeTab === 'create' ? <ClipboardList className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
                    {activeTab === 'create' ? 'View Batches' : 'New Harvest Batch'}
                </button>
            </div>

            {activeTab === 'create' ? (
                <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
                        <Sprout className="h-5 w-5 text-green-600" />
                        Log New Harvest
                    </h2>
                    <form onSubmit={handleCreateBatch} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Batch Name/ID</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                                value={newBatch.batchName}
                                onChange={(e) => setNewBatch({ ...newBatch, batchName: e.target.value })}
                                placeholder="e.g. Harvest-NOV-27"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Plantain Type</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                                value={newBatch.plantainType}
                                onChange={(e) => setNewBatch({ ...newBatch, plantainType: e.target.value })}
                                placeholder="e.g. False Horn"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Harvest Quantity (Bunches)</label>
                            <input
                                type="number"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                                value={newBatch.harvestSize}
                                onChange={(e) => setNewBatch({ ...newBatch, harvestSize: e.target.value })}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={isPending || isConfirming}
                            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                        >
                            {isPending || isConfirming ? <Loader2 className="animate-spin h-5 w-5" /> : 'Create Batch'}
                        </button>
                    </form>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {farmerBatches && farmerBatches.length > 0 ? (
                        farmerBatches.map((batchId) => (
                            <BatchCard key={batchId.toString()} batchId={batchId} />
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12 text-gray-500">
                            No batches found. Create your first harvest log!
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function BatchCard({ batchId }) {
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

    const statusColors = ['bg-gray-100 text-gray-600', 'bg-blue-100 text-blue-600', 'bg-yellow-100 text-yellow-600', 'bg-purple-100 text-purple-600', 'bg-green-100 text-green-600'];
    const statusLabels = ['Created', 'Processing', 'Processed', 'Shipping', 'Delivered'];

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="font-semibold text-gray-900">{batch.batchName}</h3>
                    <p className="text-sm text-gray-500">ID: #{batch.batchId.toString()}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[batch.status]}`}>
                    {statusLabels[batch.status]}
                </span>
            </div>

            <div className="space-y-2 text-sm text-gray-600">
                <div className="flex justify-between">
                    <span>Type:</span>
                    <span className="font-medium">{batch.plantainType}</span>
                </div>
                <div className="flex justify-between">
                    <span>Quantity:</span>
                    <span className="font-medium">{batch.harvestSize.toString()} Bunches</span>
                </div>
                <div className="flex justify-between">
                    <span>Date:</span>
                    <span className="font-medium">{new Date(Number(batch.harvestTime) * 1000).toLocaleDateString()}</span>
                </div>
            </div>
        </div>
    );
}
