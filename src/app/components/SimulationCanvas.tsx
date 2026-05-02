import { useRef, useEffect, useState } from "react";
import { useDrop } from "react-dnd";
import { Play, Pause, RotateCcw } from "lucide-react";
import { Button } from "./ui/button";

interface Car {
  id: string;
  x: number;
  y: number;
  color: string;
  speed: number;
  direction: "right" | "left" | "up" | "down";
  lane: number;
  crashedUntil?: number;
}

interface TrafficLight {
  id: string;
  x: number;
  y: number;
  state: "red" | "yellow" | "green";
  timeRemaining: number;
}

export function SimulationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cars, setCars] = useState<Car[]>([]);
  const [trafficLights, setTrafficLights] = useState<TrafficLight[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hoveredCar, setHoveredCar] = useState<string | null>(null);
  const [hoveredLight, setHoveredLight] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [draggedCar, setDraggedCar] = useState<string | null>(null);
  const [draggedLight, setDraggedLight] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const animationRef = useRef<number>();

  const lightDurations = {
    green: 8,
    yellow: 3,
    red: 8,
  } as const;
  
  // Refs to store current state for animation loop
  const carsRef = useRef<Car[]>([]);
  const trafficLightsRef = useRef<TrafficLight[]>([]);
  const hoveredCarRef = useRef<string | null>(null);
  const hoveredLightRef = useRef<string | null>(null);

  // Update refs when state changes
  useEffect(() => {
    carsRef.current = cars;
  }, [cars]);

  useEffect(() => {
    trafficLightsRef.current = trafficLights;
  }, [trafficLights]);

  useEffect(() => {
    hoveredCarRef.current = hoveredCar;
  }, [hoveredCar]);

  useEffect(() => {
    hoveredLightRef.current = hoveredLight;
  }, [hoveredLight]);

  const [{ isOver }, drop] = useDrop(() => ({
    accept: ["car", "trafficLight"],
    drop: (item: { type: string }, monitor) => {
      const offset = monitor.getClientOffset();
      if (offset && canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const x = offset.x - rect.left;
        const y = offset.y - rect.top;

        if (item.type === "car") {
          addCar(x, y);
        } else if (item.type === "trafficLight") {
          addTrafficLight(x, y);
        }
      }
    },
    collect: (monitor) => ({
      isOver: !!monitor.isOver(),
    }),
  }));

  // Initialize with some default elements
  useEffect(() => {
    // Add some initial cars
    const initialCars: Car[] = [
      { id: "1", x: 100, y: 225, color: "#3B82F6", speed: 2, direction: "right", lane: 0 },
      { id: "2", x: 300, y: 225, color: "#EF4444", speed: 1.5, direction: "right", lane: 0 },
      { id: "3", x: 500, y: 275, color: "#10B981", speed: 2.5, direction: "left", lane: 1 },
      { id: "4", x: 700, y: 385, color: "#F59E0B", speed: 1.8, direction: "right", lane: 0 },
      { id: "5", x: 325, y: 100, color: "#8B5CF6", speed: 1.7, direction: "down", lane: 0 },
      { id: "6", x: 575, y: 500, color: "#EC4899", speed: 2.2, direction: "up", lane: 0 },
    ];

    // Add initial traffic lights
    const initialLights: TrafficLight[] = [
      { id: "1", x: 400, y: 190, state: "red", timeRemaining: lightDurations.red },
      { id: "2", x: 600, y: 350, state: "green", timeRemaining: lightDurations.green },
      { id: "3", x: 200, y: 470, state: "yellow", timeRemaining: lightDurations.yellow },
    ];

    setCars(initialCars);
    setTrafficLights(initialLights);
  }, []);

  const addCar = (x: number, y: number) => {
    const colors = ["#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899"];
    
    // Determine which road/lane the car is on and set direction accordingly
    let direction: "right" | "left" | "up" | "down" = "right";
    let laneY = y;
    let laneX = x;
    
    // Check if on horizontal roads
    if (y >= 200 && y <= 300) {
      // Top horizontal road
      if (y < 250) {
        // Top lane - goes right
        direction = "right";
        laneY = 225;
      } else {
        // Bottom lane - goes left
        direction = "left";
        laneY = 275;
      }
    } else if (y >= 360 && y <= 460) {
      // Bottom horizontal road
      if (y < 410) {
        // Top lane - goes right
        direction = "right";
        laneY = 385;
      } else {
        // Bottom lane - goes left
        direction = "left";
        laneY = 435;
      }
    }
    // Check if on vertical roads
    else if (x >= 300 && x <= 400) {
      // Left vertical road
      if (x < 350) {
        // Left lane - goes down
        direction = "down";
        laneX = 325;
      } else {
        // Right lane - goes up
        direction = "up";
        laneX = 375;
      }
    } else if (x >= 500 && x <= 600) {
      // Right vertical road
      if (x < 550) {
        // Left lane - goes down
        direction = "down";
        laneX = 525;
      } else {
        // Right lane - goes up
        direction = "up";
        laneX = 575;
      }
    }
    
    const newCar: Car = {
      id: Date.now().toString() + Math.random(),
      x: laneX,
      y: laneY,
      color: colors[Math.floor(Math.random() * colors.length)],
      speed: Math.random() * 1.5 + 1,
      direction,
      lane: 0,
    };
    setCars((prev) => [...prev, newCar]);
  };

  const addTrafficLight = (x: number, y: number) => {
    const newLight: TrafficLight = {
      id: Date.now().toString(),
      x,
      y,
      state: "red",
      timeRemaining: lightDurations.red,
    };
    setTrafficLights((prev) => [...prev, newLight]);
  };

  const getNextLightState = (state: TrafficLight["state"]) => {
    if (state === "green") return "yellow";
    if (state === "yellow") return "red";
    return "green";
  };

  const shouldStopForLight = (car: Car, lights: TrafficLight[]) => {
    const stopDistance = 45;
    for (const light of lights) {
      if (light.state === "green") continue;

      if (car.direction === "right") {
        if (light.x > car.x && light.x - car.x < stopDistance && Math.abs(light.y - car.y) < 40) {
          return true;
        }
      } else if (car.direction === "left") {
        if (light.x < car.x && car.x - light.x < stopDistance && Math.abs(light.y - car.y) < 40) {
          return true;
        }
      } else if (car.direction === "down") {
        if (light.y > car.y && light.y - car.y < stopDistance && Math.abs(light.x - car.x) < 40) {
          return true;
        }
      } else if (car.direction === "up") {
        if (light.y < car.y && car.y - light.y < stopDistance && Math.abs(light.x - car.x) < 40) {
          return true;
        }
      }
    }

    return false;
  };

  // Draw roads
  const drawRoads = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    // Horizontal roads (paths) - now wider for 2 lanes
    ctx.fillStyle = "#374151";
    ctx.fillRect(0, 200, width, 100);
    ctx.fillRect(0, 360, width, 100);

    // Vertical roads (paths) - now wider for 2 lanes
    ctx.fillRect(300, 0, 100, height);
    ctx.fillRect(500, 0, 100, height);

    // Road markings (dashed lines) - center lines
    ctx.strokeStyle = "#FCD34D";
    ctx.lineWidth = 2;
    ctx.setLineDash([15, 10]);

    // Horizontal center lane markings
    ctx.beginPath();
    ctx.moveTo(0, 250);
    ctx.lineTo(width, 250);
    ctx.moveTo(0, 410);
    ctx.lineTo(width, 410);
    ctx.stroke();

    // Vertical center lane markings
    ctx.beginPath();
    ctx.moveTo(350, 0);
    ctx.lineTo(350, height);
    ctx.moveTo(550, 0);
    ctx.lineTo(550, height);
    ctx.stroke();

    ctx.setLineDash([]);

    // Intersections
    ctx.fillStyle = "#4B5563";
    ctx.fillRect(300, 200, 100, 100);
    ctx.fillRect(500, 200, 100, 100);
    ctx.fillRect(300, 360, 100, 100);
    ctx.fillRect(500, 360, 100, 100);
  };

  // Draw traffic lights
  const drawTrafficLights = (ctx: CanvasRenderingContext2D) => {
    trafficLightsRef.current.forEach((light) => {
      // Background box (black)
      ctx.fillStyle = "#000000";
      ctx.fillRect(light.x - 15, light.y - 40, 30, 80);

      // Red light
      ctx.fillStyle = light.state === "red" ? "#EF4444" : "#450A0A";
      ctx.beginPath();
      ctx.arc(light.x, light.y - 20, 10, 0, Math.PI * 2);
      ctx.fill();

      // Yellow light
      ctx.fillStyle = light.state === "yellow" ? "#F59E0B" : "#451A03";
      ctx.beginPath();
      ctx.arc(light.x, light.y, 10, 0, Math.PI * 2);
      ctx.fill();

      // Green light
      ctx.fillStyle = light.state === "green" ? "#10B981" : "#064E3B";
      ctx.beginPath();
      ctx.arc(light.x, light.y + 20, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "12px system-ui";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${light.timeRemaining}s`, light.x, light.y + 40);

      // Draw delete button if hovered
      if (hoveredLightRef.current === light.id) {
        // Delete button background
        ctx.fillStyle = "#EF4444";
        ctx.beginPath();
        ctx.arc(light.x + 20, light.y - 45, 8, 0, Math.PI * 2);
        ctx.fill();

        // X mark
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(light.x + 17, light.y - 48);
        ctx.lineTo(light.x + 23, light.y - 42);
        ctx.moveTo(light.x + 23, light.y - 48);
        ctx.lineTo(light.x + 17, light.y - 42);
        ctx.stroke();
      }
    });
  };

  // Draw cars
  const drawCars = (ctx: CanvasRenderingContext2D) => {
    carsRef.current.forEach((car) => {
      // Car body (dot with glow)
      ctx.shadowBlur = 20;
      ctx.shadowColor = car.color;
      ctx.fillStyle = car.color;
      ctx.beginPath();
      ctx.arc(car.x, car.y, 12, 0, Math.PI * 2);
      ctx.fill();

      // Reset shadow
      ctx.shadowBlur = 0;

      if ((car.crashedUntil ?? 0) > Date.now()) {
        ctx.strokeStyle = "#F87171";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(car.x, car.y, 14, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Direction indicator (adjusted based on direction)
      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      let indicatorX = car.x;
      let indicatorY = car.y;
      
      switch (car.direction) {
        case "right":
          indicatorX = car.x + 6;
          break;
        case "left":
          indicatorX = car.x - 6;
          break;
        case "down":
          indicatorY = car.y + 6;
          break;
        case "up":
          indicatorY = car.y - 6;
          break;
      }
      
      ctx.arc(indicatorX, indicatorY, 3, 0, Math.PI * 2);
      ctx.fill();

      // Draw delete button if hovered
      if (hoveredCarRef.current === car.id) {
        // Delete button background
        ctx.fillStyle = "#EF4444";
        ctx.beginPath();
        ctx.arc(car.x + 14, car.y - 14, 8, 0, Math.PI * 2);
        ctx.fill();

        // X mark
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(car.x + 11, car.y - 17);
        ctx.lineTo(car.x + 17, car.y - 11);
        ctx.moveTo(car.x + 17, car.y - 17);
        ctx.lineTo(car.x + 11, car.y - 11);
        ctx.stroke();
      }
    });
  };

  // Animation loop
  const animate = () => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.fillStyle = "#1F2937";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw elements
    drawRoads(ctx, canvas.width, canvas.height);
    drawTrafficLights(ctx);
    drawCars(ctx);

    animationRef.current = requestAnimationFrame(animate);
  };

  // Separate effect for updating car positions
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCars((prevCars) => {
        const now = Date.now();
        const crashedIds = new Set<string>();

        for (let i = 0; i < prevCars.length; i += 1) {
          for (let j = i + 1; j < prevCars.length; j += 1) {
            const a = prevCars[i];
            const b = prevCars[j];
            const distance = Math.hypot(a.x - b.x, a.y - b.y);
            if (distance < 20) {
              crashedIds.add(a.id);
              crashedIds.add(b.id);
            }
          }
        }

        return prevCars.map((car) => {
          if (!canvasRef.current) return car;

          if ((car.crashedUntil ?? 0) > now) {
            return car;
          }

          if (crashedIds.has(car.id)) {
            return { ...car, crashedUntil: now + 1500 };
          }
          
          let newX = car.x;
          let newY = car.y;
          let newDirection = car.direction;
          
          // Check for collision with other cars ahead
          let hasCollision = false;
          const collisionDistance = 30; // Minimum distance to maintain
          
          for (const otherCar of prevCars) {
            if (otherCar.id === car.id) continue;
            
            // Check if other car is ahead in the same direction
            const distance = Math.sqrt((car.x - otherCar.x) ** 2 + (car.y - otherCar.y) ** 2);
            
            if (distance < collisionDistance) {
              // Check if the other car is in front
              if (
                (car.direction === "right" && otherCar.x > car.x && Math.abs(otherCar.y - car.y) < 20) ||
                (car.direction === "left" && otherCar.x < car.x && Math.abs(otherCar.y - car.y) < 20) ||
                (car.direction === "down" && otherCar.y > car.y && Math.abs(otherCar.x - car.x) < 20) ||
                (car.direction === "up" && otherCar.y < car.y && Math.abs(otherCar.x - car.x) < 20)
              ) {
                hasCollision = true;
                break;
              }
            }
          }
          
          const stopForLight = shouldStopForLight(car, trafficLightsRef.current);

          // Only move if no collision and not stopped by a light
          if (!hasCollision && !stopForLight) {
            // Move car based on current direction
            switch (car.direction) {
              case "right":
                newX += car.speed;
                break;
              case "left":
                newX -= car.speed;
                break;
              case "down":
                newY += car.speed;
                break;
              case "up":
                newY -= car.speed;
                break;
            }
          }
          
          // Check if car is at an intersection and randomly change direction
          const isAtIntersection = 
            ((newX >= 300 && newX <= 400) || (newX >= 500 && newX <= 600)) &&
            ((newY >= 200 && newY <= 300) || (newY >= 360 && newY <= 460));
          
          if (isAtIntersection && Math.random() > 0.98) { // 2% chance per frame to turn
            const possibleTurns: Array<{direction: "right" | "left" | "up" | "down", x: number, y: number}> = [];
            
            // Determine possible turns based on current direction and position
            if (car.direction === "right") {
              possibleTurns.push({ direction: "right", x: newX, y: newY }); // Continue straight
              possibleTurns.push({ direction: "down", x: 325, y: newY }); // Turn down (left lane of vertical road)
              possibleTurns.push({ direction: "up", x: 375, y: newY }); // Turn up (right lane of vertical road)
            } else if (car.direction === "left") {
              possibleTurns.push({ direction: "left", x: newX, y: newY }); // Continue straight
              possibleTurns.push({ direction: "down", x: 325, y: newY }); // Turn down
              possibleTurns.push({ direction: "up", x: 375, y: newY }); // Turn up
            } else if (car.direction === "down") {
              possibleTurns.push({ direction: "down", x: newX, y: newY }); // Continue straight
              possibleTurns.push({ direction: "right", x: newX, y: 225 }); // Turn right (top lane of horizontal road)
              possibleTurns.push({ direction: "left", x: newX, y: 275 }); // Turn left (bottom lane of horizontal road)
            } else if (car.direction === "up") {
              possibleTurns.push({ direction: "up", x: newX, y: newY }); // Continue straight
              possibleTurns.push({ direction: "right", x: newX, y: 225 }); // Turn right
              possibleTurns.push({ direction: "left", x: newX, y: 275 }); // Turn left
            }
            
            const turn = possibleTurns[Math.floor(Math.random() * possibleTurns.length)];
            newDirection = turn.direction;
            newX = turn.x;
            newY = turn.y;
          }
          
          // Wrap around canvas edges
          if (newX > canvasRef.current.width) newX = 0;
          if (newX < 0) newX = canvasRef.current.width;
          if (newY > canvasRef.current.height) newY = 0;
          if (newY < 0) newY = canvasRef.current.height;
          
          return { ...car, x: newX, y: newY, direction: newDirection };
        });
      });
    }, 16); // ~60fps

    return () => clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setTrafficLights((prev) =>
        prev.map((light) => {
          if (light.timeRemaining > 1) {
            return { ...light, timeRemaining: light.timeRemaining - 1 };
          }

          const nextState = getNextLightState(light.state);
          return {
            ...light,
            state: nextState,
            timeRemaining: lightDurations[nextState],
          };
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set canvas size
    const resizeCanvas = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    animate();

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  const handleReset = () => {
    setCars([]);
    setTrafficLights([]);
    setIsPlaying(false);
  };

  const toggleTrafficLight = (id: string) => {
    setTrafficLights((prev) =>
      prev.map((light) => {
        if (light.id === id) {
          const states: ("red" | "yellow" | "green")[] = ["red", "yellow", "green"];
          const currentIndex = states.indexOf(light.state);
          const nextState = states[(currentIndex + 1) % states.length];
          return {
            ...light,
            state: nextState,
            timeRemaining: lightDurations[nextState],
          };
        }
        return light;
      })
    );
  };

  const deleteCar = (id: string) => {
    setCars((prev) => prev.filter((car) => car.id !== id));
  };

  const deleteTrafficLight = (id: string) => {
    setTrafficLights((prev) => prev.filter((light) => light.id !== id));
  };

  return (
    <div ref={drop} className="w-full h-full relative">
      <canvas
        ref={canvasRef}
        className={`w-full h-full ${isOver ? "ring-4 ring-blue-500" : ""} ${
          draggedCar || draggedLight ? "cursor-grabbing" : "cursor-default"
        }`}
        onMouseDown={(e) => {
          const rect = canvasRef.current?.getBoundingClientRect();
          if (!rect) return;
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;

          // Check if clicked on delete button for a car
          for (const car of cars) {
            const deleteButtonDist = Math.sqrt((x - (car.x + 14)) ** 2 + (y - (car.y - 14)) ** 2);
            if (deleteButtonDist < 8) {
              return; // Don't start drag if clicking delete button
            }
          }

          // Check if clicked on delete button for a traffic light
          for (const light of trafficLights) {
            const deleteButtonDist = Math.sqrt((x - (light.x + 20)) ** 2 + (y - (light.y - 45)) ** 2);
            if (deleteButtonDist < 8) {
              return; // Don't start drag if clicking delete button
            }
          }

          // Check if clicked on a car to start dragging
          for (const car of cars) {
            const distance = Math.sqrt((x - car.x) ** 2 + (y - car.y) ** 2);
            if (distance < 15) {
              setDraggedCar(car.id);
              setDragOffset({ x: x - car.x, y: y - car.y });
              return;
            }
          }

          // Check if clicked on a traffic light to start dragging
          for (const light of trafficLights) {
            const distance = Math.sqrt((x - light.x) ** 2 + (y - light.y) ** 2);
            if (distance < 40) {
              setDraggedLight(light.id);
              setDragOffset({ x: x - light.x, y: y - light.y });
              return;
            }
          }
        }}
        onClick={(e) => {
          // Only handle clicks if not dragging
          if (draggedCar || draggedLight) return;

          const rect = canvasRef.current?.getBoundingClientRect();
          if (!rect) return;
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;

          // Check if clicked on delete button for a car
          cars.forEach((car) => {
            const deleteButtonDist = Math.sqrt((x - (car.x + 14)) ** 2 + (y - (car.y - 14)) ** 2);
            if (deleteButtonDist < 8) {
              deleteCar(car.id);
              return;
            }
          });

          // Check if clicked on delete button for a traffic light
          trafficLights.forEach((light) => {
            const deleteButtonDist = Math.sqrt((x - (light.x + 20)) ** 2 + (y - (light.y - 45)) ** 2);
            if (deleteButtonDist < 8) {
              deleteTrafficLight(light.id);
              return;
            }
          });

          // Check if clicked on a traffic light (to toggle state)
          trafficLights.forEach((light) => {
            const distance = Math.sqrt((x - light.x) ** 2 + (y - light.y) ** 2);
            if (distance < 40) {
              toggleTrafficLight(light.id);
            }
          });
        }}
        onMouseMove={(e) => {
          const rect = canvasRef.current?.getBoundingClientRect();
          if (!rect) return;
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          setMousePos({ x, y });

          // If dragging a car, update its position
          if (draggedCar) {
            setCars((prev) =>
              prev.map((car) =>
                car.id === draggedCar
                  ? { ...car, x: x - dragOffset.x, y: y - dragOffset.y }
                  : car
              )
            );
            return;
          }

          // If dragging a traffic light, update its position
          if (draggedLight) {
            setTrafficLights((prev) =>
              prev.map((light) =>
                light.id === draggedLight
                  ? { ...light, x: x - dragOffset.x, y: y - dragOffset.y }
                  : light
              )
            );
            return;
          }

          // Check if mouse is over a car
          let foundCar = false;
          cars.forEach((car) => {
            const distance = Math.sqrt((x - car.x) ** 2 + (y - car.y) ** 2);
            if (distance < 15) {
              setHoveredCar(car.id);
              foundCar = true;
            }
          });
          if (!foundCar) setHoveredCar(null);

          // Check if mouse is over a traffic light
          let foundLight = false;
          trafficLights.forEach((light) => {
            const distance = Math.sqrt((x - light.x) ** 2 + (y - light.y) ** 2);
            if (distance < 40) {
              setHoveredLight(light.id);
              foundLight = true;
            }
          });
          if (!foundLight) setHoveredLight(null);
        }}
        onMouseUp={() => {
          setDraggedCar(null);
          setDraggedLight(null);
        }}
        onMouseLeave={() => {
          setHoveredCar(null);
          setHoveredLight(null);
          setDraggedCar(null);
          setDraggedLight(null);
        }}
      />

      {/* Control buttons overlay */}
      <div className="absolute top-4 left-4 flex gap-2">
        <Button
          onClick={() => setIsPlaying(!isPlaying)}
          variant="secondary"
          size="sm"
        >
          {isPlaying ? <Pause className="size-4 mr-2" /> : <Play className="size-4 mr-2" />}
          {isPlaying ? "Pause" : "Play"}
        </Button>
        <Button onClick={handleReset} variant="secondary" size="sm">
          <RotateCcw className="size-4 mr-2" />
          Reset
        </Button>
      </div>

      {/* Stats overlay */}
      <div className="absolute bottom-4 left-4 bg-gray-800/90 p-3 rounded-lg">
        <div className="text-white text-sm space-y-1">
          <div>Cars: {cars.length}</div>
          <div>Traffic Lights: {trafficLights.length}</div>
          <div>Status: {isPlaying ? "Running" : "Paused"}</div>
        </div>
      </div>

      {/* Hovered car info */}
      {hoveredCar && (
        <div
          className="absolute bg-gray-800/90 p-3 rounded-lg pointer-events-none"
          style={{
            left: mousePos.x + 10,
            top: mousePos.y + 10,
          }}
        >
          <div className="text-white text-sm space-y-1">
            <div>Car ID: {hoveredCar}</div>
          </div>
        </div>
      )}

      {/* Hovered traffic light info */}
      {hoveredLight && (
        <div
          className="absolute bg-gray-800/90 p-3 rounded-lg pointer-events-none"
          style={{
            left: mousePos.x + 10,
            top: mousePos.y + 10,
          }}
        >
          <div className="text-white text-sm space-y-1">
            <div>Traffic Light ID: {hoveredLight}</div>
            {(() => {
              const hovered = trafficLights.find((light) => light.id === hoveredLight);
              return hovered ? <div>Timer: {hovered.timeRemaining}s</div> : null;
            })()}
          </div>
        </div>
      )}
    </div>
  );
}