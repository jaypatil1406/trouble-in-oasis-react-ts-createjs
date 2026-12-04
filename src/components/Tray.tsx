import {
    useState,
    useRef,
    useLayoutEffect,
    type PointerEvent,
} from 'react';

import { Button } from './Button';

import {
    asset,
    type Item,
} from '../model';

const ITEM_WIDTH = 209;
const TRACK_SPACING = 4;

interface ArrowProps {
    left?: boolean;
    disabled: boolean;
    click: () => void;
}

function Arrow({
    left = false,
    disabled,
    click,
}: ArrowProps) {

    return (
        <Button
            variant="arrow"
            disabled={disabled}
            onClick={click}
            aria-label={
                left
                    ? 'Previous objects'
                    : 'Next objects'
            }
        >
            <svg
                className="tray-arrow-icon"
                viewBox="0 0 80 86"
                aria-hidden="true"
            >
                <g
                    transform={
                        left
                            ? 'translate(80 0) scale(-1 1)'
                            : undefined
                    }
                >

                    <path
                        d="M14 8 Q10 7 10 15 L10 75 Q10 82 17 79 L71 48 Q77 44 71 40 Z"
                        fill="#111111"
                        transform="translate(5 4)"
                    />

                    <path
                        d="M14 8 Q10 7 10 15 L10 75 Q10 82 17 79 L71 48 Q77 44 71 40 Z"
                        fill="#33cde9"
                        stroke="#111111"
                        strokeWidth="2.6"
                        strokeLinejoin="round"
                    />

                    <path
                        d="M18 10 L18 76"
                        fill="none"
                        stroke="#e9fbff"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />

                    <path
                        d="M22 11 L69 42 Q73 44 69 46 L22 74 Z"
                        fill="#c5f3ff"
                        stroke="#111111"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                    />

                </g>
            </svg>

        </Button>
    );
}

interface TrayProps {
    items: Item[];

    begin: (
        event: PointerEvent,
        item: Item
    ) => void;

    choose: (item: Item) => void;
}

export function Tray({
    items,
    begin,
    choose,
}: TrayProps) {

    const [offset, setOffset] = useState(0);

    const [max, setMax] = useState(0);

    const viewport = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {

        const width =
            viewport.current?.clientWidth ?? 0;

        const totalWidth =
            items.length * ITEM_WIDTH -
            TRACK_SPACING;

        const maxOffset = Math.max(
            0,
            totalWidth - width
        );

        setMax(maxOffset);

        setOffset((previousOffset) =>
            Math.min(previousOffset, maxOffset)
        );

    }, [items.length]);

    const shift = (direction: number) => {

        setOffset((previousOffset) => {

            const nextOffset =
                previousOffset +
                direction * ITEM_WIDTH;

            return Math.max(
                0,
                Math.min(max, nextOffset)
            );
        });
    };

    return (

        <div className="tray">

            <Arrow
                left
                disabled={offset === 0}
                click={() => shift(-1)}
            />

            <div
                className="tray-window"
                ref={viewport}
                onWheel={(event) => {

                    const delta =
                        Math.abs(event.deltaX) >
                        Math.abs(event.deltaY)
                            ? event.deltaX
                            : event.deltaY;

                    if (delta !== 0) {
                        shift(delta > 0 ? 1 : -1);
                    }
                }}
            >

                <div
                    className="tray-track"
                    style={{
                        transform: `translateX(${-offset}px)`,
                    }}
                >

                    {items.map((item) => (

                        <div
                            key={item.id}
                            className="tray-item"
                            role="button"
                            tabIndex={0}
                            aria-label={`Drag ${item.label}`}
                            onPointerDown={(event) => {
                                begin(event, item);
                            }}
                            onKeyDown={(event) => {

                                if (
                                    event.key === 'Enter' ||
                                    event.key === ' '
                                ) {
                                    event.preventDefault();

                                    choose(item);
                                }
                            }}
                        >

                            <img
                                src={asset(item.file)}
                                alt=""
                                draggable={false}
                            />

                            <span>
                                {item.label}
                            </span>

                        </div>
                    ))}

                </div>

            </div>

            <Arrow
                disabled={offset >= max}
                click={() => shift(1)}
            />

        </div>
    );
}
