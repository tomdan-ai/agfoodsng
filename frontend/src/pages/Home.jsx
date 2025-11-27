import React from 'react';
import { Link } from 'react-router-dom';
import { Tractor, Factory, Truck, ShoppingBag } from 'lucide-react';

const RoleCard = ({ to, icon: Icon, title, description, color }) => (
    <Link
        to={to}
        className="group relative bg-white p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 hover:border-transparent overflow-hidden"
    >
        <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
        <div className="relative z-10 flex flex-col items-center text-center">
            <div className={`p-4 rounded-full bg-gray-50 group-hover:bg-white group-hover:shadow-sm transition-all duration-300 mb-4`}>
                <Icon className="h-8 w-8 text-gray-600 group-hover:text-gray-900 transition-colors" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
            <p className="text-sm text-gray-500">{description}</p>
        </div>
    </Link>
);

export default function Home() {
    return (
        <div className="min-h-[calc(100vh-64px)] bg-gray-50/50 flex flex-col items-center justify-center p-4">
            <div className="max-w-4xl w-full space-y-12">
                <div className="text-center space-y-4">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight">
                        Plantain Flour <span className="text-green-600">Traceability</span>
                    </h1>
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                        Track plantain from farm to table with blockchain transparency. Select your role to get started.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <RoleCard
                        to="/farmer"
                        icon={Tractor}
                        title="Farmer"
                        description="Log harvest details and create batches"
                        color="from-green-500 to-emerald-500"
                    />
                    <RoleCard
                        to="/processor"
                        icon={Factory}
                        title="Processor"
                        description="Process plantain into flour"
                        color="from-orange-500 to-amber-500"
                    />
                    <RoleCard
                        to="/distributor"
                        icon={Truck}
                        title="Distributor"
                        description="Manage logistics and delivery"
                        color="from-blue-500 to-cyan-500"
                    />
                    <RoleCard
                        to="/consumer"
                        icon={ShoppingBag}
                        title="Consumer"
                        description="Verify product journey"
                        color="from-purple-500 to-pink-500"
                    />
                </div>
            </div>
        </div>
    );
}
