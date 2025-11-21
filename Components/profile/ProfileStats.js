import React from "react";

export default function ProfileStats({ stats }) {
  return (
    <div className="grid grid-cols-3 gap-4">
      <div className="bg-white rounded-2xl p-4 shadow-md text-center">
        <p className="text-3xl font-bold text-gray-900">{stats.totalRides}</p>
        <p className="text-sm text-gray-500">Rides</p>
      </div>
      <div className="bg-white rounded-2xl p-4 shadow-md text-center">
        <p className="text-3xl font-bold text-gray-900">{stats.totalDistance}</p>
        <p className="text-sm text-gray-500">KM</p>
      </div>
      <div className="bg-white rounded-2xl p-4 shadow-md text-center">
        <p className="text-3xl font-bold text-gray-900">{stats.totalPosts}</p>
        <p className="text-sm text-gray-500">Posts</p>
      </div>
    </div>
  );
}