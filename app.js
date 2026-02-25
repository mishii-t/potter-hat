const SortingHat = (() => {
    const STORAGE_KEY = 'sortingHatStudents';
    const NOTE_KEY = 'note';

    const houses = {
        gryffindor: {
            name: 'Gryffindor',
            motto: 'Where dwell the brave at heart',
            emblem: '🦁',
            keywords: ['brave','courage','daring','nerve','chivalry','bold','fearless','heroic','valiant','adventurous']
        },
        hufflepuff: {
            name: 'Hufflepuff',
            motto: 'Where they are just and loyal',
            emblem: '🦡',
            keywords: ['loyal','patient','fair','hard-working','dedication','honest','kind','trust','friendship','humble']
        },
        ravenclaw: {
            name: 'Ravenclaw',
            motto: 'Where those of wit and learning will always find their kind',
            emblem: '🦅',
            keywords: ['intelligent','wise','creative','clever','learning','knowledge','wit','curious','analytical','innovative']
        },
        slytherin: {
            name: 'Slytherin',
            motto: 'Where you will make your real friends',
            emblem: '🐍',
            keywords: ['ambitious','cunning','leadership','resourceful','determined','achievement','power','strategic','driven','success']
        }
    };

    class StorageManager {
        static getStudents() {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        }

        static findStudent(name) {
            return this.getStudents().find(
                s => s.name.toLowerCase() === name.toLowerCase()
            );
        }

        static saveStudent(student) {
            const students = this.getStudents();
            students.push(student);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
        }

        static saveNote(note) {
            localStorage.setItem(NOTE_KEY, note);
        }

        static getNote() {
            return localStorage.getItem(NOTE_KEY) || '';
        }
    }

    class SortingAlgorithm {
        static determineHouse(description, name) {
            const desc = description.toLowerCase();
            const scores = {
                gryffindor: 0,
                hufflepuff: 0,
                ravenclaw: 0,
                slytherin: 0
            };

            Object.keys(houses).forEach(house => {
                houses[house].keywords.forEach(keyword => {
                    if (desc.includes(keyword)) scores[house] += 10;
                });
            });

            const words = desc.split(/\s+/);
            words.forEach(word => {
                if (word.length > 7) scores.ravenclaw += 1;
                if (/team|friend|help/.test(word)) scores.hufflepuff += 3;
                if (/lead|win|best|succeed/.test(word)) scores.slytherin += 3;
            });

            const maxScore = Math.max(...Object.values(scores));

            if (maxScore === 0) {
                const hash = name.split('').reduce((a,c)=>a+c.charCodeAt(0),0);
                const keys = Object.keys(houses);
                return keys[hash % keys.length];
            }

            return Object.keys(scores).find(h => scores[h] === maxScore);
        }
    }

    class TypeWriter {
        constructor(element, text, speed = 50) {
            this.element = element;
            this.text = text;
            this.speed = speed;
            this.index = 0;
        }

        async type() {
            return new Promise(resolve => {
                const timer = setInterval(() => {
                    if (this.index < this.text.length) {
                        this.element.textContent += this.text.charAt(this.index);
                        this.index++;
                    } else {
                        clearInterval(timer);
                        resolve();
                    }
                }, this.speed);
            });
        }
    }

    class App {
        constructor() {
            this.form = document.getElementById('form');
            this.hatSpeech = document.getElementById('hatSpeech');
            this.hatSpeechAnimation = document.getElementById('hatSpeechAnimation');
            this.header = document.querySelector('.header');
            this.resultContainer = document.getElementById('resultContainer');
            this.sortingForm = document.getElementById('sortingForm');
            this.houseCard = document.getElementById('houseCard');
            this.houseName = document.getElementById('houseName');
            this.houseMotto = document.getElementById('houseMotto');
            this.houseEmblem = document.getElementById('houseEmblem');
            this.resultStudentName = document.getElementById('resultStudentName');
            this.resetBtn = document.getElementById('resetBtn');
            this.animatedHat = document.getElementById('animatedHat');

            this.init();
        }

        init() {
            this.form.addEventListener('submit', e => this.handleSubmit(e));
            this.resetBtn.addEventListener('click', () => this.reset());
            this.showWelcomeMessage();
        }

        async showWelcomeMessage() {
            this.hatSpeech.textContent = "";
            await new TypeWriter(
                this.hatSpeech,
                "Ahh... another student approaches...",
                50
            ).type();
        }

        async handleSubmit(e) {
            e.preventDefault();

            const name = document.getElementById('studentName').value.trim();
            const description = document.getElementById('studentDescription').value.trim();
            if (!name || !description) return;

            this.showAnimatedHat();
            this.hatSpeechAnimation.textContent = "";

            await new TypeWriter(
                this.hatSpeechAnimation,
                "Hmm... let me think... difficult, very difficult...",
                40
            ).type();

            await new Promise(r => setTimeout(r, 1500));

            const existing = StorageManager.findStudent(name);

            if (existing) {
                this.hatSpeechAnimation.textContent = "";
                await new TypeWriter(
                    this.hatSpeechAnimation,
                    `Ah, ${name}! I remember you... ${houses[existing.house].name}!`,
                    60
                ).type();

                await new Promise(r => setTimeout(r, 1200));
                this.hideAnimatedHat();
                this.showResult(existing);
                return;
            }

            const houseKey = SortingAlgorithm.determineHouse(description, name);

            const student = {
                name,
                description,
                house: houseKey,
                timestamp: new Date().toISOString()
            };

            StorageManager.saveStudent(student);

            this.hatSpeechAnimation.textContent = "";
            await new TypeWriter(
                this.hatSpeechAnimation,
                `${houses[houseKey].name.toUpperCase()}!`,
                80
            ).type();

            await new Promise(r => setTimeout(r, 1200));

            this.hideAnimatedHat();
            this.showResult(student);
        }

        showAnimatedHat() {
            this.animatedHat.classList.remove('hidden');
            this.sortingForm.classList.add('hidden');
            this.header.classList.add('hidden');
        }

        hideAnimatedHat() {
            this.animatedHat.classList.add('hidden');
            this.header.classList.remove('hidden');
        }

        showResult(student) {
            const house = houses[student.house];

            this.houseCard.className = 'house-card ' + student.house;
            this.houseName.textContent = house.name;
            this.houseMotto.textContent = house.motto;
            this.houseEmblem.textContent = house.emblem;
            this.resultStudentName.textContent = student.name;

            this.resultContainer.classList.remove('hidden');
        }

        reset() {
            this.resultContainer.classList.add('hidden');
            this.sortingForm.classList.remove('hidden');
            this.form.reset();
            this.showWelcomeMessage();
        }
    }

    return {
        init: () => new App()
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    SortingHat.init();
});