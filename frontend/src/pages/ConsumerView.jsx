import React, { useState } from 'react';
import { useReadContract } from 'wagmi';
import { Search, QrCode, ExternalLink, MapPin, Calendar, Package, Tractor, Factory, Truck, CheckCircle } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import SupplyChainTraceability from '../contracts/SupplyChainTraceability.json';
import { CONTRACT_ADDRESS } from '../contracts/address';

export default function ConsumerView() {
    const [searchInput, setSearchInput] = useState('');
    const [trackingId, setTrackingId] = useState('');

    const { data: batchDataRaw, isError, isLoading } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'getBatchByTrackingId',
        args: [trackingId],
        query: {
            enabled: !!trackingId,
        }
    });

    const { data: fullTraceabilityRaw } = useReadContract({
        address: CONTRACT_ADDRESS,
        abi: SupplyChainTraceability,
        functionName: 'getFullTraceability',
        args: [batchDataRaw?.[0]], // Access batchId from array
        query: {
            enabled: !!batchDataRaw,
        }
    });

    // Helper to map Batch array
    const mapBatch = (data) => (!data ? null : {
        batchId: data[0],
        farmer: data[1],
        plantainType: data[2],
        batchName: data[3],
        harvestSize: data[4],
        harvestTime: data[5],
        processor: data[6],
        processedTime: data[7],
        distributor: data[8],
        shippedTime: data[9],
        deliveredTime: data[10],
        trackingId: data[11],
        status: data[12]
    });

    // Helper to map FarmProfile array
    const mapFarm = (data) => (!data ? null : {
        farmName: data[0],
        farmType: data[1],
        farmSize: data[2],
        plantainVariety: data[3]
    });

    // Helper to map ProcessorProfile array
    const mapProcessor = (data) => (!data ? null : {
        facilityName: data[0],
        facilityType: data[1],
        flourType: data[2]
    });

    // Helper to map DistributorProfile array
    const mapDistributor = (data) => (!data ? null : {
        companyName: data[0],
        storageType: data[1],
        shipmentType: data[2]
    });

    const fullTraceability = fullTraceabilityRaw ? {
        batch: mapBatch(fullTraceabilityRaw[0]),
        farm: mapFarm(fullTraceabilityRaw[1]),
        processor: mapProcessor(fullTraceabilityRaw[2]),
        distributor: mapDistributor(fullTraceabilityRaw[3])
    } : null;

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchInput.trim()) {
            setTrackingId(searchInput.trim());
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="max-w-3xl mx-auto text-center mb-12">
                <h1 className="text-3xl font-bold text-gray-900 mb-4">Track Your Product</h1>
                <p className="text-gray-500 mb-8">Enter the tracking ID found on your product packaging to see its journey from farm to table.</p>

                <form onSubmit={handleSearch} className="relative max-w-lg mx-auto">
                    <input
                        type="text"
                        className="w-full pl-12 pr-4 py-4 rounded-full border border-gray-200 shadow-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none text-lg"
                        placeholder="Enter Tracking ID (e.g. TRK-123)"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                    />
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 h-6 w-6" />
                    <button
                        type="submit"
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-full font-medium transition-colors"
                    >
                        Track
                    </button>
                </form>
            </div>

            {trackingId && isLoading && (
                <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-500">Searching blockchain...</p>
                </div>
            )}

            {trackingId && isError && (
                <div className="text-center py-12 bg-red-50 rounded-xl">
                    <p className="text-red-600 font-medium">Tracking ID not found or invalid.</p>
                </div>
            )}

            {fullTraceability && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in">
                    {/* Main Product Info */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-900">{fullTraceability.batch.batchName}</h2>
                                    <p className="text-gray-500">Tracking ID: {fullTraceability.batch.trackingId}</p>
                                </div>
                                <div className="bg-green-100 px-4 py-2 rounded-full text-green-700 font-medium flex items-center gap-2">
                                    <CheckCircle className="h-5 w-5" />
                                    Verified on Blockchain
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-500 mb-1">Product</p>
                                    <p className="font-semibold text-gray-900">{fullTraceability.batch.plantainType}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-500 mb-1">Harvest Date</p>
                                    <p className="font-semibold text-gray-900">{new Date(Number(fullTraceability.batch.harvestTime) * 1000).toLocaleDateString()}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-500 mb-1">Processed</p>
                                    <p className="font-semibold text-gray-900">{fullTraceability.batch.processedTime > 0 ? new Date(Number(fullTraceability.batch.processedTime) * 1000).toLocaleDateString() : 'Pending'}</p>
                                </div>
                                <div className="p-4 bg-gray-50 rounded-lg">
                                    <p className="text-sm text-gray-500 mb-1">Shipped</p>
                                    <p className="font-semibold text-gray-900">{fullTraceability.batch.shippedTime > 0 ? new Date(Number(fullTraceability.batch.shippedTime) * 1000).toLocaleDateString() : 'Pending'}</p>
                                </div>
                            </div>

                            {/* Timeline */}
                            <div className="relative border-l-2 border-gray-200 ml-4 space-y-10 pb-4">
                                {/* Farm Step */}
                                <div className="relative pl-8">
                                    <div className="absolute -left-[9px] top-0 bg-white p-1 rounded-full border border-gray-200">
                                        <div className="bg-green-500 p-1.5 rounded-full">
                                            <Tractor className="h-4 w-4 text-white" />
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-gray-900">Harvested at {fullTraceability.farm.farmName}</h3>
                                        <p className="text-sm text-gray-500 mb-2">{new Date(Number(fullTraceability.batch.harvestTime) * 1000).toLocaleString()}</p>
                                        <div className="bg-gray-50 p-4 rounded-lg text-sm space-y-1">
                                            <p><span className="font-medium">Type:</span> {fullTraceability.farm.farmType}</p>
                                            <p><span className="font-medium">Variety:</span> {fullTraceability.farm.plantainVariety}</p>
                                            <p><span className="font-medium">Size:</span> {fullTraceability.farm.farmSize.toString()} Acres</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Processing Step */}
                                {fullTraceability.batch.processor !== '0x0000000000000000000000000000000000000000' && (
                                    <div className="relative pl-8">
                                        <div className="absolute -left-[9px] top-0 bg-white p-1 rounded-full border border-gray-200">
                                            <div className="bg-orange-500 p-1.5 rounded-full">
                                                <Factory className="h-4 w-4 text-white" />
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">Processed at {fullTraceability.processor.facilityName}</h3>
                                            <p className="text-sm text-gray-500 mb-2">{new Date(Number(fullTraceability.batch.processedTime) * 1000).toLocaleString()}</p>
                                            <div className="bg-gray-50 p-4 rounded-lg text-sm space-y-1">
                                                <p><span className="font-medium">Facility:</span> {fullTraceability.processor.facilityType}</p>
                                                <p><span className="font-medium">Product:</span> {fullTraceability.processor.flourType}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Distribution Step */}
                                {fullTraceability.batch.distributor !== '0x0000000000000000000000000000000000000000' && (
                                    <div className="relative pl-8">
                                        <div className="absolute -left-[9px] top-0 bg-white p-1 rounded-full border border-gray-200">
                                            <div className="bg-blue-500 p-1.5 rounded-full">
                                                <Truck className="h-4 w-4 text-white" />
                                            </div>
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">Shipped by {fullTraceability.distributor.companyName}</h3>
                                            <p className="text-sm text-gray-500 mb-2">{new Date(Number(fullTraceability.batch.shippedTime) * 1000).toLocaleString()}</p>
                                            <div className="bg-gray-50 p-4 rounded-lg text-sm space-y-1">
                                                <p><span className="font-medium">Storage:</span> {fullTraceability.distributor.storageType}</p>
                                                <p><span className="font-medium">Transport:</span> {fullTraceability.distributor.shipmentType}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* QR Code */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 text-center">
                            <h3 className="font-bold text-gray-900 mb-4 flex items-center justify-center gap-2">
                                <QrCode className="h-5 w-5" />
                                Product QR Code
                            </h3>
                            <div className="bg-white p-4 rounded-lg inline-block border border-gray-100">
                                <QRCodeSVG value={`https://agfoods.app/track/${fullTraceability.batch.trackingId}`} size={160} />
                            </div>
                            <p className="text-xs text-gray-400 mt-4">Scan to view traceability</p>
                        </div>

                        {/* Blockchain Info */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="font-bold text-gray-900 mb-4">Blockchain Record</h3>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Contract Address</p>
                                    <p className="text-xs font-mono bg-gray-50 p-2 rounded break-all">{CONTRACT_ADDRESS}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500 mb-1">Batch ID</p>
                                    <p className="text-sm font-mono">#{fullTraceability.batch.batchId.toString()}</p>
                                </div>
                                <a
                                    href={`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block w-full text-center bg-gray-50 hover:bg-gray-100 text-gray-700 font-medium py-2 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
                                >
                                    View on Etherscan
                                    <ExternalLink className="h-4 w-4" />
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
