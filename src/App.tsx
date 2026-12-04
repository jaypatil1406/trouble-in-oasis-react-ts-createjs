import {
    useEffect,
    useReducer,
    useRef,
    useState,
} from 'react';

import {
    asset,
    initial,
    items,
    reducer,
    type Item,
} from './model';

import { useScene } from './scene';
import { useDrag } from './useDrag';

import { Tray } from './components/Tray';
import { Button } from './components/Button';

import {
    Dialog,
    type DialogProps,
} from './components/Dialog';

import './style.css';

const GAME_WIDTH = 1920;
const GAME_HEIGHT = 1080;

function useFit() {

    const measure = () => {
        const scale = Math.min(
            window.innerWidth / GAME_WIDTH,
            window.innerHeight / GAME_HEIGHT
        );

        return {
            transform: `scale(${scale})`,

            left:
                (window.innerWidth -
                    GAME_WIDTH * scale) / 2,

            top:
                (window.innerHeight -
                    GAME_HEIGHT * scale) / 2,
        };
    };

    const [style, setStyle] = useState(measure);

    useEffect(() => {

        const resize = () => {
            setStyle(measure());
        };

        window.addEventListener('resize', resize);

        return () => {
            window.removeEventListener('resize', resize);
        };

    }, []);

    return style;
}

function App() {

    const [game, dispatch] = useReducer(
        reducer,
        initial
    );

    const [modal, setModal] = useState<
        'reset' | 'exit' | null
    >(null);

    const [muted, setMuted] = useState(false);

    const root = useRef<HTMLElement>(null);

    const {
        canvas,
        scene,
        status,
    } = useScene(
        game.round,
        game.placed
    );

    const fit = useFit();

    const drop = (item: Item) => {
        dispatch({
            type: 'drop',
            item,
        });
    };

    const begin = useDrag(
        root,
        scene,
        game,
        !!modal || status !== 'ready',
        drop
    );

    useEffect(() => {

        if (
            game.phase !== 'waiting' ||
            modal
        ) {
            return;
        }

        const timer = setTimeout(() => {

            dispatch({
                type: 'complete',
            });

        }, 2000);

        return () => {
            clearTimeout(timer);
        };

    }, [
        game.phase,
        game.round,
        modal,
    ]);

    const reset = () => {

        setModal(null);

        dispatch({
            type: 'reset',
        });
    };

    const closeModal = () => {
        setModal(null);
    };

    const toggleSound = () => {

        const nextMuted = !muted;

        setMuted(nextMuted);

        if (nextMuted) {
            window.speechSynthesis?.cancel();
        }
    };

    const questionText =
        `Drag the ${
            game.part === 1
                ? 'non-living'
                : 'living'
        } things that you can find in the desert.`;

    const playQuestionAudio = () => {

        if (
            muted ||
            !window.speechSynthesis
        ) {
            return;
        }

        window.speechSynthesis.cancel();

        const speech =
            new SpeechSynthesisUtterance(
                questionText
            );

        speech.lang = 'en-US';
        speech.rate = 0.9;
        speech.pitch = 1;

        window.speechSynthesis.speak(speech);
    };

    let dialog: DialogProps | undefined;

    if (status === 'error') {

        dialog = {
            title: 'Unable to load artwork or CreateJS',

            text:
                'Check your internet connection and reload.',

            label: 'Reload',

            confirm: () => {
                window.location.reload();
            },
        };
    }

    else if (status === 'loading') {

        dialog = {
            title: 'Loading artwork',

            text: 'Preparing the desert scene…',

            label: 'Please wait',

            confirm: () => {},

            disabled: true,
        };
    }

    else if (modal === 'reset') {

        dialog = {
            title: 'Restart?',

            text:
                'Start the activity again from the beginning?',

            label: 'Restart',

            confirm: reset,

            cancel: closeModal,

            cancelLabel: 'Cancel',
        };
    }

    else if (modal === 'exit') {

        dialog = {
            title: 'Exit activity?',

            text:
                'You can restart or return to the activity.',

            label: 'Restart',

            confirm: reset,

            cancel: closeModal,

            cancelLabel: 'Continue',
        };
    }

    else if (game.phase === 'start') {

        dialog = {
            title: 'Trouble in the Oasis',

            text:
                'Drag the correct objects into the desert. ' +
                'Start with the non-living things.',

            label: 'Start',

            confirm: () => {

                dispatch({
                    type: 'start',
                });
            },
        };
    }

    else if (game.phase === 'complete') {

        if (game.part === 1) {

            dialog = {
                title: 'Great work!',

                text:
                    'You found the non-living things. ' +
                    'Now look for living things in the desert.',

                label: 'Continue',

                confirm: () => {

                    dispatch({
                        type: 'advance',
                    });
                },
            };
        }

        else {

            dialog = {
                title: 'Well done!',

                text:
                    'You completed the living and ' +
                    'non-living classification activity.',

                label: 'Play Again',

                confirm: reset,
            };
        }
    }

    const availableItems =
        game.phase === 'start'
            ? []
            : items.filter(
                (item) =>
                    !game.placed.includes(item.id)
            );

    return (

        <main
            id="game"
            ref={root}
            style={fit}
            aria-label="Trouble in the Oasis game"
        >

            <div className="activity">

                <canvas
                    id="desertSceneCanvas"
                    ref={canvas}
                    width={GAME_WIDTH}
                    height={GAME_HEIGHT}
                    aria-label="Desert ecosystem CreateJS canvas"
                />

                <div className="question">

                    <div className="question-shadow" />

                    <div className="question-face">

                        <div
                            className="question-audio"
                            role="button"
                            tabIndex={0}
                            aria-label="Read question aloud"
                            aria-disabled={muted}
                            onClick={playQuestionAudio}
                            onKeyDown={(event) => {

                                if (
                                    event.key === 'Enter' ||
                                    event.key === ' '
                                ) {
                                    event.preventDefault();

                                    playQuestionAudio();
                                }
                            }}
                        >

                            <img
                                src={asset('speakee.png')}
                                alt="Speaker icon"
                            />

                        </div>

                        <span>

                            Drag the{' '}

                            {
                                game.part === 1
                                    ? 'non-living'
                                    : 'living'
                            }

                            {' '}things

                            <br />

                            that you can find in the desert.

                        </span>

                    </div>

                </div>

                <div className="controls">

                    <Button
                        variant="blue"
                        aria-label="Toggle sound"
                        aria-pressed={muted}
                        onClick={toggleSound}
                    >
                        {muted ? '♪' : '♫'}
                    </Button>

                    <Button
                        variant="blue"
                        aria-label="Restart"
                        onClick={() => setModal('reset')}
                    >
                        ↻
                    </Button>

                    <Button
                        variant="red"
                        aria-label="Exit"
                        onClick={() => setModal('exit')}
                    >
                        ×
                    </Button>

                </div>

                <Tray
                    key={game.round}
                    items={availableItems}
                    begin={begin}
                    choose={(item) => {

                        if (
                            !dialog &&
                            game.phase === 'play'
                        ) {
                            drop(item);
                        }
                    }}
                />

            </div>

            {dialog && (
                <Dialog {...dialog} />
            )}

        </main>
    );
}
export default App;
