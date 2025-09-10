import { useState, useEffect } from 'react'
import './App.css'

// Card suits and ranks
const SUITS = ['♠', '♥', '♦', '♣']
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

// Create a deck of cards
function createDeck() {
  const deck = []
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank, id: `${suit}-${rank}` })
    }
  }
  return shuffleDeck(deck)
}

// Shuffle deck using Fisher-Yates algorithm
function shuffleDeck(deck) {
  const shuffled = [...deck]
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }
  return shuffled
}

// Card component
function Card({ card, faceUp = true, onClick }) {
  const color = card.suit === '♥' || card.suit === '♦' ? 'red' : 'black'
  
  return (
    <div 
      className={`card ${faceUp ? 'face-up' : 'face-down'} ${onClick ? 'clickable' : ''}`}
      onClick={onClick}
      style={{ color }}
    >
      {faceUp ? (
        <div className="card-content">
          <div className="card-rank">{card.rank}</div>
          <div className="card-suit">{card.suit}</div>
        </div>
      ) : (
        <div className="card-back">🂠</div>
      )}
    </div>
  )
}

// Main game component
function App() {
  const [gameState, setGameState] = useState({
    humanDeck: [],
    computerDeck: [],
    pile: [],
    currentPlayer: 'human',
    gameOver: false,
    winner: null
  })

  const [celebration, setCelebration] = useState({
    show: false,
    player: null,
    card: null
  })

  // Initialize game
  const startNewGame = () => {
    const deck = createDeck()
    const half = Math.floor(deck.length / 2)
    
    setGameState({
      humanDeck: deck.slice(0, half),
      computerDeck: deck.slice(half),
      pile: [],
      currentPlayer: 'human',
      gameOver: false,
      winner: null
    })
    setCelebration({ show: false, player: null, card: null })
  }

  // Start game on component mount
  useEffect(() => {
    startNewGame()
  }, [])


  // Play a card
  const playCard = (player) => {
    if (gameState.gameOver || gameState.currentPlayer !== player) return

    const deckKey = player === 'human' ? 'humanDeck' : 'computerDeck'
    const newDeck = [...gameState[deckKey]]
    
    if (newDeck.length === 0) return

    // Take card from the front of the deck (index 0)
    const playedCard = newDeck.shift()
    const newPile = [...gameState.pile, playedCard]

    // Check if cards match (same rank)
    const canTakePile = gameState.pile.length > 0 && 
                       gameState.pile[gameState.pile.length - 1].rank === playedCard.rank

    if (canTakePile) {
      // Player takes the pile and adds it to the back of their deck
      const updatedDeck = [...newDeck, ...newPile]
      
      // Show celebration
      setCelebration({
        show: true,
        player: player,
        card: playedCard
      })
      
      // Hide celebration after 2 seconds
      setTimeout(() => {
        setCelebration({ show: false, player: null, card: null })
      }, 2000)
      
      setGameState(prev => {
        const newState = {
          ...prev,
          [deckKey]: updatedDeck,
          pile: [],
          currentPlayer: player // Winner gets to play again
        }
        
        // Check game over immediately after state update
        setTimeout(() => {
          if (newState.humanDeck.length === 0) {
            setGameState(prevState => ({
              ...prevState,
              gameOver: true,
              winner: 'computer'
            }))
          } else if (newState.computerDeck.length === 0) {
            setGameState(prevState => ({
              ...prevState,
              gameOver: true,
              winner: 'human'
            }))
          }
        }, 100)
        
        return newState
      })
    } else {
      // Regular play - switch turns
      setGameState(prev => {
        const newState = {
          ...prev,
          [deckKey]: newDeck,
          pile: newPile,
          currentPlayer: player === 'human' ? 'computer' : 'human'
        }
        
        // Check game over after a short delay
        setTimeout(() => {
          if (newState.humanDeck.length === 0) {
            setGameState(prevState => ({
              ...prevState,
              gameOver: true,
              winner: 'computer'
            }))
          } else if (newState.computerDeck.length === 0) {
            setGameState(prevState => ({
              ...prevState,
              gameOver: true,
              winner: 'human'
            }))
          }
        }, 100)
        
        return newState
      })
    }
  }

  // Computer play (automatic)
  useEffect(() => {
    if (gameState.currentPlayer === 'computer' && !gameState.gameOver) {
      const timer = setTimeout(() => {
        playCard('computer')
      }, 1000) // 1 second delay for computer play
      
      return () => clearTimeout(timer)
    }
  }, [gameState.currentPlayer, gameState.gameOver, gameState.computerDeck.length, gameState.pile.length])

  const handleHumanPlay = () => {
    playCard('human')
  }

  return (
    <div className="game-container">
      <h1>Take the Pile Card Game</h1>
      
      {/* Celebration Overlay */}
      {celebration.show && (
        <div className="celebration-overlay">
          <div className="celebration-content">
            <div className="celebration-emoji">🎉</div>
            <h2 className="celebration-text">
              {celebration.player === 'human' ? 'You' : 'Computer'} took the pile!
            </h2>
            <div className="celebration-card">
              <Card card={celebration.card} faceUp={true} />
            </div>
            <p className="celebration-subtitle">
              {celebration.player === 'human' ? 'You' : 'Computer'} played {celebration.card.rank}{celebration.card.suit}
            </p>
          </div>
        </div>
      )}
      
      {gameState.gameOver ? (
        <div className="game-over">
          <h2>Game Over!</h2>
          <p>{gameState.winner === 'human' ? 'You Win!' : 'Computer Wins!'}</p>
          <button onClick={startNewGame} className="new-game-btn">
            New Game
          </button>
        </div>
      ) : (
        <>
          {/* Computer Area */}
          <div className="player-area computer-area">
            <h3>Computer ({gameState.computerDeck.length} cards)</h3>
            <div className="deck">
              {gameState.computerDeck.slice(0, 3).map((card, index) => (
                <Card 
                  key={`${card.id}-${index}`} 
                  card={card} 
                  faceUp={false} 
                />
              ))}
            </div>
          </div>

          {/* Pile Area */}
          <div className="pile-area">
            <h3>Pile ({gameState.pile.length} cards)</h3>
            <div className="pile">
              {gameState.pile.slice(-5).map((card, index) => (
                <Card 
                  key={`${card.id}-${index}`} 
                  card={card} 
                  faceUp={true} 
                />
              ))}
            </div>
          </div>

          {/* Human Area */}
          <div className="player-area human-area">
            <h3>You ({gameState.humanDeck.length} cards)</h3>
            <div className="deck">
              {gameState.humanDeck.slice(0, 3).map((card, index) => (
                <Card 
                  key={`${card.id}-${index}`} 
                  card={card} 
                  faceUp={true} 
                />
              ))}
            </div>
            <button 
              onClick={handleHumanPlay}
              disabled={gameState.currentPlayer !== 'human' || gameState.humanDeck.length === 0}
              className="play-btn"
            >
              {gameState.currentPlayer === 'human' ? 'Play Card' : 'Wait for Computer'}
            </button>
          </div>

          {/* Game Info */}
          <div className="game-info">
            <p>Current turn: {gameState.currentPlayer === 'human' ? 'Your turn' : 'Computer\'s turn'}</p>
            <p>Match the rank of the top card to take the pile!</p>
          </div>
        </>
      )}
    </div>
  )
}

export default App
