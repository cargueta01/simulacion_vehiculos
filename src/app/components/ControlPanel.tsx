import { useState } from "react";
import { useDrag } from "react-dnd";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Slider } from "./ui/slider";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import {
  Car,
  TrafficCone,
  Plus,
  Settings,
  Zap,
  CircleDot,
} from "lucide-react";

function DraggableCar() {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: "car",
    item: { type: "car" },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      className={`cursor-move p-4 border-2 border-dashed border-blue-500 bg-blue-500/10 rounded-lg transition-opacity ${
        isDragging ? "opacity-50" : "opacity-100"
      }`}
    >
      <div className="flex items-center gap-2 text-blue-400">
        <Car className="size-5" />
        <span className="text-sm">Drag to add Car</span>
      </div>
    </div>
  );
}

function DraggableTrafficLight() {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: "trafficLight",
    item: { type: "trafficLight" },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
  }));

  return (
    <div
      ref={drag}
      className={`cursor-move p-4 border-2 border-dashed border-amber-500 bg-amber-500/10 rounded-lg transition-opacity ${
        isDragging ? "opacity-50" : "opacity-100"
      }`}
    >
      <div className="flex items-center gap-2 text-amber-400">
        <CircleDot className="size-5" />
        <span className="text-sm">Drag to add Traffic Light</span>
      </div>
    </div>
  );
}

export function ControlPanel() {
  const [trafficFlow, setTrafficFlow] = useState([50]);
  const [carSpeed, setCarSpeed] = useState([50]);
  const [lightDuration, setLightDuration] = useState([30]);

  return (
    <div className="w-80 bg-gray-800 border-l border-gray-700 flex flex-col overflow-y-auto">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-white flex items-center gap-2">
          <Settings className="size-5" />
          Control Panel
        </h2>
      </div>

      <div className="flex-1 p-4 space-y-6">
        {/* Add Elements Section */}
        <Card className="bg-gray-900 border-gray-700 p-4">
          <h3 className="text-white mb-3 flex items-center gap-2">
            <Plus className="size-4" />
            Add Elements
          </h3>
          <div className="space-y-3">
            <DraggableCar />
            <DraggableTrafficLight />
          </div>
          <p className="text-xs text-gray-400 mt-3">
            Drag and drop onto the map to add new elements
          </p>
        </Card>

        <Separator className="bg-gray-700" />

        {/* Traffic Flow Control */}
        <Card className="bg-gray-900 border-gray-700 p-4">
          <h3 className="text-white mb-3 flex items-center gap-2">
            <Zap className="size-4" />
            Traffic Flow
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm text-gray-300">Density</label>
                <Badge variant="secondary">{trafficFlow[0]}%</Badge>
              </div>
              <Slider
                value={trafficFlow}
                onValueChange={setTrafficFlow}
                max={100}
                step={1}
                className="w-full"
              />
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" className="flex-1">
                Low
              </Button>
              <Button size="sm" variant="outline" className="flex-1">
                Medium
              </Button>
              <Button size="sm" variant="outline" className="flex-1">
                High
              </Button>
            </div>
          </div>
        </Card>

        {/* Car Controls */}
        <Card className="bg-gray-900 border-gray-700 p-4">
          <h3 className="text-white mb-3 flex items-center gap-2">
            <Car className="size-4" />
            Car Settings
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm text-gray-300">Speed</label>
                <Badge variant="secondary">{carSpeed[0]}%</Badge>
              </div>
              <Slider
                value={carSpeed}
                onValueChange={setCarSpeed}
                max={100}
                step={1}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Button size="sm" variant="outline" className="w-full">
                Clear All Cars
              </Button>
              <Button size="sm" variant="outline" className="w-full">
                Generate Random Traffic
              </Button>
            </div>
          </div>
        </Card>

        {/* Traffic Light Controls */}
        <Card className="bg-gray-900 border-gray-700 p-4">
          <h3 className="text-white mb-3 flex items-center gap-2">
            <TrafficCone className="size-4" />
            Traffic Lights
          </h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm text-gray-300">Light Duration (s)</label>
                <Badge variant="secondary">{lightDuration[0]}</Badge>
              </div>
              <Slider
                value={lightDuration}
                onValueChange={setLightDuration}
                min={10}
                max={60}
                step={5}
                className="w-full"
              />
            </div>
            <div className="space-y-2">
              <Button size="sm" variant="outline" className="w-full">
                Sync All Lights
              </Button>
              <Button size="sm" variant="outline" className="w-full">
                Clear All Lights
              </Button>
            </div>
            <div className="pt-2">
              <p className="text-xs text-gray-400 mb-2">Click lights on map to change state</p>
              <div className="flex gap-2 items-center">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-xs text-gray-400">Red</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <span className="text-xs text-gray-400">Yellow</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-xs text-gray-400">Green</span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Simulation Info */}
        <Card className="bg-gray-900 border-gray-700 p-4">
          <h3 className="text-white mb-3">Simulation Info</h3>
          <div className="space-y-2 text-sm text-gray-300">
            <div className="flex justify-between">
              <span>Map Size:</span>
              <span className="text-gray-400">Dynamic</span>
            </div>
            <div className="flex justify-between">
              <span>Intersections:</span>
              <span className="text-gray-400">9 main</span>
            </div>
            <div className="flex justify-between">
              <span>Roads:</span>
              <span className="text-gray-400">6 main roads</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
