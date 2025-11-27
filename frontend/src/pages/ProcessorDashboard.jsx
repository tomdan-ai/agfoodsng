import React, { useState, useEffect } from 'react';
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { Factory, Loader2, Package, CheckCircle } from 'lucide-react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import SupplyChainTraceability from '../contracts/SupplyChainTraceability.json';
import { CONTRACT_ADDRESS } from '../contracts/address';

const PROCESSOR_ROLE = 2;

export default function ProcessorDashboard() {
    const { address, isConnected } = useAccount();
    const [activeTab, setActiveTab] = useState('available');

    // Form States
    const [processorProfile, setProcessorProfile] = useState({
        facilityName: '',
        facilityType: '',
        flourType: ''
    });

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
        functionName: 'processorProfiles',
        args: [address],
    });

    const { data: availableBatches, refetch: refetchAvailable } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'getAvailableBatchesForProcessing',
    });

    const { data: processedBatches, refetch: refetchProcessed } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'getProcessedBatchesForShipping',
    });

    // Contract Writes
    const { writeContract, data: hash, isPending } = useWriteContract();
    const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

    useEffect(() => {
        if (isSuccess) {
            refetchAvailable();
            refetchProcessed();
        }
    }, [isSuccess, refetchAvailable, refetchProcessed]);

    const handleRegister = async (e) => {
        e.preventDefault();
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: SupplyChainTraceability,
            functionName: 'registerUser',
            args: [PROCESSOR_ROLE, processorProfile.facilityName],
        });
    };

    const handleCreateProfile = async (e) => {
        e.preventDefault();
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: SupplyChainTraceability,
            functionName: 'createProcessorProfile',
            args: [
                processorProfile.facilityName,
                processorProfile.facilityType,
                processorProfile.flourType
            ],
        });
    };

    const handleProcessBatch = async (batchId) => {
        writeContract({
            address: CONTRACT_ADDRESS,
            abi: SupplyChainTraceability,
            functionName: 'processBatch',
            args: [batchId],
        });
    };

    if (!isConnected) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh]">
                <Factory className="h-16 w-16 text-gray-300 mb-4" />
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Connect Wallet to Access Processor Dashboard</h2>
                <ConnectButton />
            </div>
        );
    }

    if (userRole === 0) {
        return (
            <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-xl shadow-sm border border-gray-100">
                <div className="text-center mb-6">
                    <div className="bg-orange-100 p-3 rounded-full w-fit mx-auto mb-4">
                        <Factory className="h-8 w-8 text-orange-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">Register as Processor</h2>
                    <p className="text-gray-500 mt-2">Create your account to process harvests.</p>
                </div>

                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Facility Name</label>
                        <input
                            type="text"
                            required
                            className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none"
                            value={processorProfile.facilityName}
                            onChange={(e) => setProcessorProfile({ ...processorProfile, facilityName: e.target.value })}
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={isPending || isConfirming}
                        className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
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
                    <h2 className="text-2xl font-bold text-gray-900">Complete Facility Profile</h2>
                    <p className="text-gray-500 mt-2">Tell us about your processing facility.</p>
                </div>

                <form onSubmit={handleCreateProfile} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Facility Name</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none"
                                value={processorProfile.facilityName}
                                onChange={(e) => setProcessorProfile({ ...processorProfile, facilityName: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Facility Type</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none"
                                value={processorProfile.facilityType}
                                onChange={(e) => setProcessorProfile({ ...processorProfile, facilityType: e.target.value })}
                                placeholder="e.g. Industrial Mill"
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1">Flour Type Produced</label>
                            <input
                                type="text"
                                required
                                className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:ring-2 focus:ring-orange-500 outline-none"
                                value={processorProfile.flourType}
                                onChange={(e) => setProcessorProfile({ ...processorProfile, flourType: e.target.value })}
                                placeholder="e.g. Plantain Flour"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={isPending || isConfirming}
                        className="w-full bg-orange-600 hover:bg-orange-700 text-white font-semibold py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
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
                    <h1 className="text-2xl font-bold text-gray-900">Processor Dashboard</h1>
                    <p className="text-gray-500">Facility: {profileData?.[0]}</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setActiveTab('available')}
                        className={`px-4 py-2 rounded-lg transition-colors ${activeTab === 'available' ? 'bg-orange-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                    >
                        Available Batches
                    </button>
                    <button
                        onClick={() => setActiveTab('processed')}
                        className={`px-4 py-2 rounded-lg transition-colors ${activeTab === 'processed' ? 'bg-orange-600 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'}`}
                    >
                        Processed History
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {activeTab === 'available' ? (
                    availableBatches && availableBatches.length > 0 ? (
                        availableBatches.map((batchId) => (
                            <BatchCard
                                key={batchId.toString()}
                                batchId={batchId}
                                onProcess={() => handleProcessBatch(batchId)}
                                isProcessing={isPending || isConfirming}
                            />
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12 text-gray-500">
                            No batches available for processing.
                        </div>
                    )
                ) : (
                    processedBatches && processedBatches.length > 0 ? (
                        processedBatches.map((batchId) => (
                            <BatchCard key={batchId.toString()} batchId={batchId} isHistory />
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12 text-gray-500">
                            No processed batches found.
                        </div>
                    )
                )}
            </div>
        </div>
    );
}

function BatchCard({ batchId, onProcess, isProcessing, isHistory }) {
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
                <div className="bg-green-100 p-2 rounded-full">
                    <Package className="h-5 w-5 text-green-600" />
                </div>
            </div>

            <div className="space-y-2 text-sm text-gray-600 mb-6">
                <div className="flex justify-between">
                    <span>Type:</span>
                    <span className="font-medium">{batch.plantainType}</span>
                </div>
                <div className="flex justify-between">
                    <span>Quantity:</span>
                    <span className="font-medium">{batch.harvestSize.toString()} Bunches</span>
                </div>
                <div className="flex justify-between">
                    <span>Harvest Date:</span>
                    <span className="font-medium">{new Date(Number(batch.harvestTime) * 1000).toLocaleDateString()}</span>
                </div>
            </div>

            {!isHistory && (
                <button
                    onClick={onProcess}
                    disabled={isProcessing}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                    {isProcessing ? <Loader2 className="animate-spin h-4 w-4" /> : 'Process Batch'}
                </button>
            )}

            {isHistory && (
                <div className="w-full bg-green-50 text-green-700 font-medium py-2 rounded-lg flex items-center justify-center gap-2">
                    <CheckCircle className="h-4 w-4" />
                    Processed
                </div>
            )}
        </div>
    );
}
