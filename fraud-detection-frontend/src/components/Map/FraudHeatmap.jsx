import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import useFraudStore from '../../context/fraudStore';

const FraudHeatmap = () => {
    const { heatmapData } = useFraudStore();

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'HIGH': return '#ef4444';
            case 'MEDIUM': return '#f59e0b';
            case 'LOW': return '#3b82f6';
            default: return '#94a3b8';
        }
    };

    return (
        <div className="glass p-4 rounded-3xl animate-in zoom-in duration-500">
            <h3 className="text-lg font-bold mb-4 px-4">Live Fraud Hotspots</h3>
            <div className="rounded-2xl overflow-hidden border border-slate-200">
                <MapContainer center={[20, 0]} zoom={2} scrollWheelZoom={true}>
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    {heatmapData?.features.map((feature, idx) => (
                        <CircleMarker
                            key={idx}
                            center={[feature.geometry.coordinates[1], feature.geometry.coordinates[0]]}
                            radius={8 + (feature.properties.flagCount * 2)}
                            fillColor={getSeverityColor(feature.properties.severity)}
                            color="#fff"
                            weight={2}
                            opacity={0.8}
                            fillOpacity={0.6}
                        >
                            <Popup>
                                <div className="p-2">
                                    <p className="font-bold text-slate-900">User: {feature.properties.userId}</p>
                                    <p className="text-sm text-slate-500">Amount: ${feature.properties.amount}</p>
                                    <p className="text-sm text-slate-500">Flags: {feature.properties.flagCount}</p>
                                    <p className="text-sm font-bold mt-2" style={{ color: getSeverityColor(feature.properties.severity) }}>
                                        Severity: {feature.properties.severity}
                                    </p>
                                </div>
                            </Popup>
                        </CircleMarker>
                    ))}
                </MapContainer>
            </div>
        </div>
    );
};

export default FraudHeatmap;
