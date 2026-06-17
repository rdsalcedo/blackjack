const FACEUP = true;
const FACEDOWN = false;

const suits = ["C", "H", "S", "D"];

const suitSpriteRow = {
    C: 0,
    H: 1,
    S: 2,
    D: 3
};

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

const rankSpriteColumn = {
    A: 0,
    2: 1,
    3: 2,
    4: 3,
    5: 4,
    6: 5,
    7: 6,
    8: 7,
    9: 8,
    10: 9,
    J: 10,
    Q: 11,
    K: 12
};

const dealerHand = [];

const playerHands = {
    1: [],
    2: [],
    3: [],
    4: [],
    5: [],
    6: [],
    7: []
};

const CARD_SPRITE = {
    width: 237,
    height: 333,

    columnPitch: 281,
    rowPitch: 379,

    leftMargin: 496,
    topMargin: 1166,

    backgroundWidth: 4990,
    backgroundHeight: 3460,

    imageUrl: "assets/cards/Color_52_Faces_v.2.0.svg",
    backImageUrl: "assets/cards/card-back.svg"
};

const TABLE_CURVE = {
    start: { x: 200, y: 300 },
    control: { x: 800, y: 920 },
    end: { x: 1400, y: 300 }
};

const dealerPosition = {
    handSpot: {x: 750, y: 160},
    betSpot: {}
};

const seatPositions = generateSeatPositions(7);
renderBettingSpots(seatPositions);

function pointOnQuadraticBezier(t, p0, p1, p2) {

    const mt = 1 - t;

    return {
        x:
            mt * mt * p0.x +
            2 * mt * t * p1.x +
            t * t * p2.x,

        y:
            mt * mt * p0.y +
            2 * mt * t * p1.y +
            t * t * p2.y
    };
}

function tangentOnQuadraticBezier(t, p0, p1, p2 ) {

    return {
        x:
            2 * (1 - t) * (p1.x - p0.x) +
            2 * t * (p2.x - p1.x),

        y:
            2 * (1 - t) * (p1.y - p0.y) +
            2 * t * (p2.y - p1.y)
    };
}

function normalize(v) {

    const length =
        Math.hypot(v.x, v.y);

    return {
        x: v.x / length,
        y: v.y / length
    };
}

function offsetPosition(point, tangent, offset) {

    const normal = normalize({
        x: tangent.y,
        y: -tangent.x
    });

    return {
        x: point.x + normal.x * offset,
        y: point.y + normal.y * offset
    };
}

function generateSeatPositions(playerCount) {

    const betSpotOffset = 70;
    const handSpotOffset = 170;

    const positions = {};

    const minT = 0.05;
    const maxT = 0.95;

    for (let i = 0; i < playerCount; i++) {

        const t =
            minT +
            (i * (maxT - minT)) /
            (playerCount - 1);

        const point = pointOnQuadraticBezier(
                t,
                TABLE_CURVE.start,
                TABLE_CURVE.control,
                TABLE_CURVE.end
        );
        const tangent = tangentOnQuadraticBezier(
                t,
                TABLE_CURVE.start,
                TABLE_CURVE.control,
                TABLE_CURVE.end
            );

        positions[i + 1] = {
            betSpot: offsetPosition(point, tangent, betSpotOffset),
            handSpot: offsetPosition(point, tangent, handSpotOffset)
        };
    }

    return positions;
}

function svgToScreen(svgX, svgY) {

    const svg =
        document.querySelector("svg");

    const rect =
        svg.getBoundingClientRect();

    return {
        x: rect.left + (svgX / 1600) * rect.width,
        y: rect.top + (svgY / 900) * rect.height
    };
}

function getCardPosition(card, scale) {
    const rankIndex = rankSpriteColumn[card.rank];
    const suitIndex = suitSpriteRow[card.suit];

    return {
        x: scale * (-(rankIndex * CARD_SPRITE.columnPitch) - CARD_SPRITE.leftMargin),
        y: scale * (-(suitIndex * CARD_SPRITE.rowPitch) - CARD_SPRITE.topMargin)
    };
}

function renderCard(card, scale) {

    const pos =
        getCardPosition(card.card, scale);

    const div =
        document.createElement("div");

    div.style.width = `${CARD_SPRITE.width * scale}px`;
    div.style.height = `${CARD_SPRITE.height * scale}px`;

    if (card.faceUp) {
        div.className = "card";

        div.style.backgroundImage =
            `url(${CARD_SPRITE.imageUrl})`;

        div.style.backgroundPosition =
            `${pos.x}px ${pos.y}px`;

        div.style.backgroundSize =
            `${CARD_SPRITE.backgroundWidth * scale}px ${CARD_SPRITE.backgroundHeight * scale}px`;
    } else {
        div.className = "card-back";

        div.style.backgroundImage =
            `url(${CARD_SPRITE.backImageUrl})`;
        div.style.backgroundPosition =
            `0px 0px`;
        div.style.backgroundSize =
            `${CARD_SPRITE.width * scale}px ${CARD_SPRITE.height * scale}px`;
    }

    return div;
}

function clearCards() {

    document
        .querySelectorAll(".card")
        .forEach(card => card.remove());

}

function renderHands(seats) {

    clearCards();

    for (const seat of seats) {
        if (seat.occupied) {
            renderHand(
                playerHands[seat.seatNumber],
                seatPositions[seat.seatNumber]
            );
        }
    }

    renderHand(
        dealerHand,
        dealerPosition
    );
}

function renderHand(hand, position) {

    const cardSpacing = 25;
    const scale = 0.33;

    hand.forEach((card, index) => {

        const cardElement =
            renderCard(card, scale);

        cardElement.style.position =
            "absolute";

        const cardPositionOnScreen = svgToScreen(position.handSpot.x + index * cardSpacing, position.handSpot.y);

        cardElement.style.left =
            `${cardPositionOnScreen.x}px`;

        cardElement.style.top =
            `${cardPositionOnScreen.y}px`;

        document.body.appendChild(
            cardElement
        );
    });
}

function renderBettingSpots(seatPositions) {

    const layer =
        document.getElementById("betting-spots");

    layer.innerHTML = "";

    Object.entries(seatPositions)
        .forEach(([seatNumber, seat]) => {

            renderBettingSpot(
                layer,
                seat.betSpot.x,
                seat.betSpot.y,
                seatNumber
            );
        });
}

function renderBettingSpot(
    parent,
    x,
    y,
    seatNumber
) {

    const circle =
        document.createElementNS(
            "http://www.w3.org/2000/svg",
            "circle"
        );

    circle.setAttribute("cx", x);
    circle.setAttribute("cy", y);

    circle.setAttribute("r", 32);

    circle.setAttribute("class", "betting-circle");

    circle.dataset.seatNumber =
        seatNumber;

    parent.appendChild(circle);
}

function createDeck() {

    const deck = [];

    for (const suit of suits) {
        for (const rank of ranks) {

            let value;

            if (rank === "A") {
                value = 11;
            } else if (
                rank === "K" ||
                rank === "Q" ||
                rank === "J"
            ) {
                value = 10;
            } else {
                value = Number(rank);
            }

            deck.push({
                id: `${rank}_${suit}`,
                rank,
                suit,
                value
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

function dealOpeningHands(deck, seats) {

    // const dealerHand = [];

    // const playerHands = {};

    for (const seat of seats) {

        if (seat.occupied) {
            playerHands[seat.seatNumber] = [];
        }
    }

    // First card

    for (const seat of seats) {

        if (!seat.occupied) {
            continue;
        }

        playerHands[seat.seatNumber].push({
            card: deck.pop(),
            faceUp: FACEUP
        });
    }

    dealerHand.push({
        card: deck.pop(),
        faceUp: FACEUP
    });

    // Second card

    for (const seat of seats) {

        if (!seat.occupied) {
            continue;
        }

        playerHands[seat.seatNumber].push({
            card: deck.pop(),
            faceUp: FACEUP
        });
    }

    dealerHand.push({
        card: deck.pop(),
        faceUp: FACEDOWN
    });

    return {
        playerHands,
        dealerHand
    };
}