import './style.css'
import * as THREE from 'three'

let score = 0
let gameOver = false
let obstacleTimer = 0

const scoreElement = document.getElementById('score')
const messageElement = document.getElementById('message')

const scene = new THREE.Scene()
scene.background = new THREE.Color(0x87ceeb)

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
)
camera.position.set(0, 6, 10)
camera.lookAt(0, 0, 0)

const renderer = new THREE.WebGLRenderer({ antialias: true })
renderer.setSize(window.innerWidth, window.innerHeight)
renderer.shadowMap.enabled = true
document.body.appendChild(renderer.domElement)

const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
scene.add(ambientLight)

const directionalLight = new THREE.DirectionalLight(0xffffff, 1)
directionalLight.position.set(5, 10, 5)
directionalLight.castShadow = true
scene.add(directionalLight)

const groundGeometry = new THREE.PlaneGeometry(12, 30)
const groundMaterial = new THREE.MeshStandardMaterial({ color: 0x228b22 })
const ground = new THREE.Mesh(groundGeometry, groundMaterial)
ground.rotation.x = -Math.PI / 2
ground.receiveShadow = true
scene.add(ground)

const playerGeometry = new THREE.BoxGeometry(1, 1, 1)
const playerMaterial = new THREE.MeshStandardMaterial({ color: 0x0077ff })
const player = new THREE.Mesh(playerGeometry, playerMaterial)
player.position.set(0, 0.5, 4)
player.castShadow = true
scene.add(player)

const obstacles = []

function createObstacle() {
  const geometry = new THREE.BoxGeometry(1, 1, 1)
  const material = new THREE.MeshStandardMaterial({ color: 0xff3333 })
  const obstacle = new THREE.Mesh(geometry, material)

  obstacle.position.x = Math.floor(Math.random() * 7) - 3
  obstacle.position.y = 0.5
  obstacle.position.z = -12
  obstacle.castShadow = true

  scene.add(obstacle)
  obstacles.push(obstacle)
}

const keys = {}

window.addEventListener('keydown', (event) => {
  keys[event.key.toLowerCase()] = true

  if (gameOver && event.key.toLowerCase() === 'r') {
    restartGame()
  }
})

window.addEventListener('keyup', (event) => {
  keys[event.key.toLowerCase()] = false
})

function updatePlayer() {
  if (keys['a'] || keys['arrowleft']) {
    player.position.x -= 0.12
  }

  if (keys['d'] || keys['arrowright']) {
    player.position.x += 0.12
  }

  player.position.x = Math.max(-5, Math.min(5, player.position.x))
}

function checkCollision(obstacle) {
  const playerBox = new THREE.Box3().setFromObject(player)
  const obstacleBox = new THREE.Box3().setFromObject(obstacle)

  return playerBox.intersectsBox(obstacleBox)
}

function updateObstacles() {
  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obstacle = obstacles[i]
    obstacle.position.z += 0.12

    if (checkCollision(obstacle)) {
      gameOver = true
      messageElement.textContent = 'Game Over! Press R to restart.'
    }

    if (obstacle.position.z > 6) {
      scene.remove(obstacle)
      obstacles.splice(i, 1)

      if (!gameOver) {
        score += 1
        scoreElement.textContent = score
      }
    }
  }
}

function restartGame() {
  score = 0
  gameOver = false
  obstacleTimer = 0
  scoreElement.textContent = score
  messageElement.textContent = 'Use A/D or Arrow Keys to move'

  player.position.set(0, 0.5, 4)

  for (const obstacle of obstacles) {
    scene.remove(obstacle)
  }

  obstacles.length = 0
}

function animate() {
  requestAnimationFrame(animate)

  if (!gameOver) {
    updatePlayer()
    updateObstacles()

    obstacleTimer++

    if (obstacleTimer > 60) {
      createObstacle()
      obstacleTimer = 0
    }
  }

  renderer.render(scene, camera)
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight
  camera.updateProjectionMatrix()
  renderer.setSize(window.innerWidth, window.innerHeight)
})

animate()