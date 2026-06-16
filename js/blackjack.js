const suits = ["C", "H", "S", "D"];

const ranks = [
    "A",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "J",
    "Q",
    "K"
];

const CARD_WIDTH = 238;
const CARD_HEIGHT = 333;
const GAP_WIDTH = 43;
const GAP_HEIGHT = 43;
const X_OFFSET = 496;
const Y_OFFSET = 1168;

function getCardPosition(card) {

    const rankIndex =
        ranks.indexOf(card.rank);

    const suitIndex =
        suits.indexOf(card.suit);

    // return card.rank + "_" + card.suit;
    return {
        x: -(rankIndex * (CARD_WIDTH + GAP_WIDTH)) - X_OFFSET,
        y: -(suitIndex * (CARD_HEIGHT + GAP_HEIGHT)) - Y_OFFSET
    };
}

function renderCard(card) {

    const pos =
        getCardPosition(card);

    const div =
        document.createElement("div");

    div.className = "card";

    div.style.backgroundImage =
        "url('assets/cards/Color_52_Faces_v.2.0.svg')";

    div.style.backgroundPosition =
        `${pos.x}px ${pos.y}px`;

    div.style.backgroundSize =
        // `${13 * (CARD_WIDTH + GAP_WIDTH)}px ${4 * (CARD_HEIGHT + GAP_HEIGHT)}px`;    
        // `${13 * CARD_WIDTH}px ${4 * CARD_HEIGHT}px`;    
        `4992px 3456px`;

    div.style.border = "2px solid black";

    return div;
}

function createDeck() {

    const deck = [];

    for (const suit of suits) {
        for (const rank of ranks) {

            deck.push({
                suit,
                rank
            });

        }
    }

    return deck;
}

function shuffle(deck) {

    for (let i = deck.length - 1; i > 0; i--) {

        const j = Math.floor(
            Math.random() * (i + 1)
        );

        [deck[i], deck[j]] =
            [deck[j], deck[i]];
    }

    return deck;
}

