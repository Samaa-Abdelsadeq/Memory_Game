
interface ICard {
    id: number;
    value: number;
    originalLabel: string;
    element: HTMLElement;
    isFlipped: boolean;
    isMatched: boolean;
}

class SoundManager {
    private sounds: { [key: string]: HTMLAudioElement } = {};
    constructor() {
        this.sounds = {
            start: new Audio('/assets/audio/fulltrack.mp3'),
            flip: new Audio('/assets/audio/flip.mp3'),
            success: new Audio('/assets/audio/good.mp3'),
            fail: new Audio('/assets/audio/fail.mp3'),
            gameOver: new Audio('/assets/audio/game-over.mp3')
        };
    }

    play(soundName: string) {
        const sound = this.sounds[soundName];
        if (sound) {
            sound.currentTime = 0; 
            sound.play().catch(e => console.log("Audio play blocked until user interaction."));
        }
    }

    stop(soundName: string) {
        const sound = this.sounds[soundName];
        if (sound) {
            sound.pause();
            sound.currentTime = 0;
        }
    }
}

class MemoryGame {
    private counter: number = 0;
    private cards: ICard[] = [];
    private flippedCards: ICard[] = [];
    private matchedPairs: number = 0;
    private totalPairs: number = 10;
    private soundManager: SoundManager;
    private canClick: boolean = true;

    private progressBar: HTMLElement | null;
    private progressBarContainer: HTMLElement | null;

    constructor() {
        this.soundManager = new SoundManager();
        this.progressBar = document.querySelector('.progress');
        this.progressBarContainer = document.querySelector('.progressBar');
        this.init();
    }
    private init(): void {
        const cardElements = document.querySelectorAll('.card');
        const imageIds = this.generateShuffledValues();
        cardElements.forEach((el, index) => {
            const card: ICard = {
                id: index,
                value: imageIds[index], 
                element: el as HTMLElement,
                originalLabel: (el as HTMLElement).innerText.trim(),
                isFlipped: false,
                isMatched: false
            };
            this.unflipCard(card);
            card.element.addEventListener('click', () => this.handleCardClick(card));
            this.cards.push(card);
        });

        document.body.addEventListener('click', () => this.soundManager.play('start'), { once: true });
    }

    private generateShuffledValues(): number[] {
        let values = [0,0,1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9];
        return values.sort(() => Math.random() - 0.5);
    }

    private handleCardClick(card: ICard): void {
        if (!this.canClick || card.isFlipped || card.isMatched) return;

        this.flipCard(card);
        this.flippedCards.push(card);

        if (this.flippedCards.length === 2) {
            this.checkForMatch();
        }
    }

    private flipCard(card: ICard): void {
        card.isFlipped = true;
        card.element.classList.add('flipped');
        card.element.style.backgroundImage = `url('/assets/images/${card.value}.jpg')`;
        card.element.style.backgroundSize = "100% 100%";
        this.soundManager.stop('fail');
        this.soundManager.stop('success');
        this.soundManager.play('flip');
        card.element.innerText = ""; 
    }

    private unflipCard(card: ICard): void {
        this.counter++;
        card.isFlipped = false;
        card.element.classList.remove('flipped');
        card.element.style.backgroundImage = "url('/assets/back.jpg')";
        card.element.style.backgroundSize = "cover";
        card.element.innerText = card.originalLabel;
    }

    private checkForMatch(): void {
        this.canClick = false;
        const [card1, card2] = this.flippedCards;

        if (card1.value === card2.value) {
            card1.isMatched = true;
            card2.isMatched = true;
            this.matchedPairs++;
            this.soundManager.stop('fail');
            this.soundManager.play('success');
            this.updateProgress();
            this.resetTurn();
        } else {
            this.soundManager.stop('success');
            this.soundManager.play('fail');
            setTimeout(() => {
                this.unflipCard(card1);
                this.unflipCard(card2);
                this.resetTurn();
            }, 1000);
        }
    }

    private resetTurn(): void {
        this.flippedCards = [];
        this.canClick = true;
        
        if (this.matchedPairs === this.totalPairs) {
            this.soundManager.stop('start');
            this.soundManager.stop('flip');
            this.soundManager.stop('success');
            this.soundManager.stop('fail');
            this.soundManager.play('gameOver');
        }
    }

    private updateProgress(): void {
        const percentage = (this.matchedPairs / this.totalPairs) * 100;
        if (this.progressBar && this.progressBarContainer) {
            this.progressBar.style.width = `${percentage}%`;
            this.progressBar.innerText = `${percentage}%`;
            this.progressBar.style.backgroundColor = "green";
            this.progressBar.style.color = "white";
            this.progressBarContainer.style.textAlign = "center";
            this.progressBarContainer.style.backgroundColor = "gray";
        }
    }
}


window.addEventListener('DOMContentLoaded', () => {
    new MemoryGame();
});