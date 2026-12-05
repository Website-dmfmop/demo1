import React from 'react';

/**
 * Renders both the date and time of a record's timestamp in Admin/Workspace tables.
 */
export const SubmissionDateTime = ({ value }) => {
    if (!value) return <span>-</span>;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return <span>-</span>;

    return (
        <div>
            <div className="font-medium text-gray-700">{date.toLocaleDateString()}</div>
            <div className="text-[11px] text-gray-400">
                {date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
        </div>
    );
};

export const DeclarationBadge = ({ accepted }) => {
    if (!accepted) return null;
    return (
        <span className="inline-block text-[10px] text-green-700 font-bold uppercase tracking-wider bg-green-50 border border-green-200 px-2 py-0.5 rounded w-fit">
            Declared
        </span>
    );
};

export default SubmissionDateTime;
