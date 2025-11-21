import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function TrackRideDialog({ open, onClose }) {
  const [formData, setFormData] = useState({
    title: "",
    distance: "",
    duration: "",
    avg_speed: "",
    calories: "",
    elevation: "",
    difficulty: "moderate",
    weather: "sunny",
    ride_date: new Date().toISOString().split('T')[0]
  });
  
  const queryClient = useQueryClient();

  const createRideMutation = useMutation({
    mutationFn: (data) => base44.entities.Ride.create({
      ...data,
      distance: parseFloat(data.distance),
      duration: parseFloat(data.duration),
      avg_speed: parseFloat(data.avg_speed),
      calories: parseFloat(data.calories),
      elevation: data.elevation ? parseFloat(data.elevation) : 0,
      ride_date: new Date(data.ride_date).toISOString()
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rides'] });
      queryClient.invalidateQueries({ queryKey: ['user-rides'] });
      onClose();
      setFormData({
        title: "",
        distance: "",
        duration: "",
        avg_speed: "",
        calories: "",
        elevation: "",
        difficulty: "moderate",
        weather: "sunny",
        ride_date: new Date().toISOString().split('T')[0]
      });
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    createRideMutation.mutate(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Log Your Ride</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Ride Title</Label>
            <Input
              id="title"
              placeholder="Morning ride, Weekend adventure..."
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="distance">Distance (km)</Label>
              <Input
                id="distance"
                type="number"
                step="0.1"
                placeholder="25.5"
                value={formData.distance}
                onChange={(e) => setFormData(prev => ({ ...prev, distance: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="duration">Duration (min)</Label>
              <Input
                id="duration"
                type="number"
                placeholder="60"
                value={formData.duration}
                onChange={(e) => setFormData(prev => ({ ...prev, duration: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="avg_speed">Avg Speed (km/h)</Label>
              <Input
                id="avg_speed"
                type="number"
                step="0.1"
                placeholder="25.0"
                value={formData.avg_speed}
                onChange={(e) => setFormData(prev => ({ ...prev, avg_speed: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="calories">Calories</Label>
              <Input
                id="calories"
                type="number"
                placeholder="450"
                value={formData.calories}
                onChange={(e) => setFormData(prev => ({ ...prev, calories: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="elevation">Elevation (m)</Label>
              <Input
                id="elevation"
                type="number"
                placeholder="150"
                value={formData.elevation}
                onChange={(e) => setFormData(prev => ({ ...prev, elevation: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="ride_date">Ride Date</Label>
              <Input
                id="ride_date"
                type="date"
                value={formData.ride_date}
                onChange={(e) => setFormData(prev => ({ ...prev, ride_date: e.target.value }))}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="difficulty">Difficulty</Label>
              <Select
                value={formData.difficulty}
                onValueChange={(value) => setFormData(prev => ({ ...prev, difficulty: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="easy">Easy</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="challenging">Challenging</SelectItem>
                  <SelectItem value="extreme">Extreme</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="weather">Weather</Label>
              <Select
                value={formData.weather}
                onValueChange={(value) => setFormData(prev => ({ ...prev, weather: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sunny">Sunny</SelectItem>
                  <SelectItem value="cloudy">Cloudy</SelectItem>
                  <SelectItem value="rainy">Rainy</SelectItem>
                  <SelectItem value="windy">Windy</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createRideMutation.isPending}
              className="flex-1 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
            >
              {createRideMutation.isPending ? "Saving..." : "Save Ride"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

