import { useTitle } from '../lib/site.jsx';
export function Head({ title, children }) { useTitle(title + ' (admin)'); return <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl font-bold">{title}</h1><div className="flex flex-wrap gap-2">{children}</div></div>; }
export const Table = ({ head, children }) => <div className="card overflow-x-auto"><table className="w-full min-w-[44rem] text-left"><thead><tr className="border-b border-line text-sm text-mute">{head.map((h) => <th key={h} className="px-4 py-3 font-medium">{h}</th>)}</tr></thead><tbody className="divide-y divide-line">{children}</tbody></table></div>;
export const Td = ({ children, className = '' }) => <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>;
