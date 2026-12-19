import { use } from 'react';
import type { AboutData } from '../types';

/** Читает Promise внутри Suspense, чтобы остальная страница оставалась доступной. */
export function AboutContent({ resource }: { resource: Promise<AboutData> }) {
    const data = use(resource);
    return (
        <div className="about-content">
            <h3>{data.title}</h3>
            <p>{data.description}</p>
            <div className="principles">
                {data.principles.map((text, index) => (
                    <div key={text}>
                        <span>0{index + 1}</span>
                        <p>{text}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
