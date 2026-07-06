import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from "react-native";


const SCREEN_WIDTH = Dimensions.get("window").width;
const SCREEN_HEIGHT = Dimensions.get("window").height;


const SHIP_WIDTH = 60;
const SHIP_HEIGHT = 60;
const ASTEROID_SIZE = 40;
const MOVE_DISTANCE = 20;
const ASTEROID_SPEED = 8;

export default function HomeScreen() {
  // Spaceship Position
  const [shipX, setShipX] = useState(
  SCREEN_WIDTH / 2
  );

  // Asteroid Position
  const [asteroidX, setAsteroidX] = useState(
    Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE)
  );

  const [asteroidY, setAsteroidY] = useState(0);

  // Score
const [score, setScore] = useState(0);

// High Score
const [highScore, setHighScore] = useState(0);

// Game Over
const [gameOver, setGameOver] = useState(false);

  // Move Left
  const moveLeft = () => {
    if (gameOver) return;

    setShipX((currentX) =>
      Math.max(
      SHIP_WIDTH / 2,
      currentX - MOVE_DISTANCE)
    );
  };

  // Move Right
  const moveRight = () => {
    if (gameOver) return;

    setShipX((currentX) =>
      Math.min(
        SCREEN_WIDTH - SHIP_WIDTH / 2,
        currentX + MOVE_DISTANCE)
      );
  };

  //Restart Game 
  const restartGame = () => {

  // Reset score
  setScore(0);

  // Hide Game Over
  setGameOver(false);

  // Move spaceship back to center
  setShipX(SCREEN_WIDTH / 2);

  // Move asteroid to top
  setAsteroidY(0);

  // Give asteroid a new random X position
  setAsteroidX(
    Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE)
  );

};

const saveHighScore = async (newScore: number) => {
  try {
    await AsyncStorage.setItem(
      "HIGH_SCORE",
      newScore.toString()
    );
  } catch (error) {
    console.log("Error saving high score:", error);
  }
};

const loadHighScore = async () => {
  try {
    const savedScore = await AsyncStorage.getItem("HIGH_SCORE");

    if (savedScore !== null) {
      setHighScore(Number(savedScore));
    }
  } catch (error) {
    console.log("Error loading high score:", error);
  }
};

  useEffect(() => {
    loadHighScore();
  }, []);

  useEffect(() => {
    const gameLoop = setInterval(() => {
      if (gameOver) return;

      setAsteroidY((currentY) => {
        const nextY = currentY + ASTEROID_SPEED;

        // Spaceship Rectangle
        const shipLeft = shipX - SHIP_WIDTH / 2;
        const shipRight = shipX + SHIP_WIDTH / 2;

        const shipTop =
          SCREEN_HEIGHT - 120 - SHIP_HEIGHT;

        const shipBottom =
          SCREEN_HEIGHT - 120;

        // Asteroid Rectangle
        const asteroidLeft = asteroidX;
        const asteroidRight =
          asteroidX + ASTEROID_SIZE;

        const asteroidTop = nextY;
        const asteroidBottom =
          nextY + ASTEROID_SIZE;

        // Collision Detection
        const collision =
          asteroidLeft < shipRight &&
          asteroidRight > shipLeft &&
          asteroidTop < shipBottom &&
          asteroidBottom > shipTop;

        if (collision) {
          if (score > highScore) {
            setHighScore(score);
            saveHighScore(score);
          }
          setGameOver(true);
          return currentY;
        }

        // Asteroid reached bottom
        if (nextY > SCREEN_HEIGHT) {
          setScore((oldScore) => oldScore + 1);

          setAsteroidX(
            Math.random() *
              (SCREEN_WIDTH - ASTEROID_SIZE)
          );

          return 0;
        }

        return nextY;
      });
    }, 30);

    return () => clearInterval(gameLoop);
  }, [shipX, asteroidX, gameOver]);

  return (
    <LinearGradient colors={["#020617", "#0F172A", "#1E3A8A"]} style={styles.container}>

      <Text style={styles.title}>
        Space Escape Runner
      </Text>

      <Text style={styles.score}>
        Current Score : {score}
      </Text>
      
      <Text style={styles.highScore}>
        High Score : {highScore}
      </Text>

      {!gameOver && (
        <TouchableOpacity style={styles.startButton}>
          <Text style={styles.buttonText}> Start Game</Text>
        </TouchableOpacity>
      )}

      {gameOver && (
        <View style={styles.overlay}>
          <View style={styles.gameOverBox}>
            <Text style={styles.gameOverText}> GAME OVER </Text>
            <Text style={styles.finalScore}> Final Score : {score} </Text>
            <TouchableOpacity style={styles.restartButton} onPress={restartGame} >
              <Text style={styles.buttonText}> Restart Game </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}


      {/* Asteroid */}
      <View
        style={[
          styles.asteroid,
          {
            left: asteroidX,
            top: asteroidY,
          },
        ]}
      />

      {/* Spaceship */}
      <View
        style={[
          styles.shipContainer,
          {
            left: shipX,
            transform: [
            {
              translateX: -SHIP_WIDTH / 2,
            },
            ],
          }
        ]}
      >
        <View style={styles.leftWing} />

          <View style={styles.body}>
            <View style={styles.window} />
          </View>

        <View style={styles.rightWing} />
      </View>

      {/* Controls */}
      <View style={styles.controls}>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={moveLeft}
          disabled={gameOver}
        >
          <Text style={styles.buttonText}>
            Move Left
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlButton}
          onPress={moveRight}
          disabled={gameOver}
        >
          <Text style={styles.buttonText}>
            Move Right
          </Text>
        </TouchableOpacity>

      </View>

    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
  flex: 1,
  backgroundColor: "#081229",
  alignItems: "center",
  paddingTop: 70,
},

title: {
  fontSize: 30,
  fontWeight: "bold",
  color: "white",
},

score: {
  fontSize: 22,
  color: "#8FD3FF",
  marginTop: 15,
},

highScore: {
  fontSize: 20,
  color: "#FFD700",
  marginTop: 10,
},

startButton: {
  marginTop: 25,
  backgroundColor: "#2563EB",
  paddingHorizontal: 35,
  paddingVertical: 15,
  borderRadius: 15,
  elevation: 6,
},

restartButton: {
  backgroundColor: "#22C55E",
  width: "100%",
  paddingVertical: 15,
  borderRadius: 15,
  alignItems: "center",
},

buttonText: {
  color: "white",
  fontSize: 18,
  fontWeight: "bold",
},

overlay: {
  position: "absolute",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.55)",
  justifyContent: "center",
  alignItems: "center",
},

gameOverBox: {
  width: "85%",
  backgroundColor: "#111827",
  borderRadius: 25,
  paddingVertical: 30,
  paddingHorizontal: 20,
  alignItems: "center",
  borderWidth: 2,
  borderColor: "#2563EB",
},

gameOverText: {
  fontSize: 42,
  fontWeight: "bold",
  color: "#FF3B30",
  marginBottom: 15,
},

finalScore: {
  fontSize: 28,
  fontWeight: "bold",
  color: "#FFD700",
  marginBottom: 25,
},

asteroid: {
  position: "absolute",
  width: ASTEROID_SIZE,
  height: ASTEROID_SIZE,
  borderRadius: ASTEROID_SIZE / 2,
  backgroundColor: "#8B5A2B",
},

shipContainer: {
  position: "absolute",
  bottom: 120,
  width: SHIP_WIDTH,
  height: SHIP_HEIGHT,
  flexDirection: "row",
  alignItems: "flex-end",
},

leftWing: {
  width: 15,
  height: 20,
  backgroundColor: "#60A5FA",
  borderTopLeftRadius: 10,
},

body: {
  width: 30,
  height: 50,
  backgroundColor: "#E5E7EB",
  borderTopLeftRadius: 20,
  borderTopRightRadius: 20,
  justifyContent: "center",
  alignItems: "center",
},

window: {
  width: 12,
  height: 12,
  borderRadius: 6,
  backgroundColor: "#2563EB",
},

rightWing: {
  width: 15,
  height: 20,
  backgroundColor: "#60A5FA",
  borderTopRightRadius: 10,
},

controls: {
  position: "absolute",
  bottom: 25,
  flexDirection: "row",
},

controlButton: {
  backgroundColor: "#2563EB",
  marginHorizontal: 10,
  paddingHorizontal: 20,
  paddingVertical: 15,
  borderRadius: 10,
},
});