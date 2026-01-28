export interface FeedbackRow {
    overall_rating?: number;
    rating?: number;
    play_duration_seconds?: number;
    playtime_seconds?: number;
    crash_count?: number;
}

export interface SessionStats {
    testers_count: number;
    average_rating: number;
    rating_distribution: Record<number, number>;
    average_playtime_seconds: number;
    crash_rate: number;
}

export function computeSessionStats(feedbackRows: FeedbackRow[]): SessionStats {
    const testersCount = feedbackRows.length;
    
    if (testersCount === 0) {
        return {
            testers_count: 0,
            average_rating: 0,
            rating_distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
            average_playtime_seconds: 0,
            crash_rate: 0
        };
    }

    let totalRating = 0;
    let totalPlaytime = 0;
    let sessionsWithCrash = 0;
    const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

    feedbackRows.forEach(row => {
        // Handle potential different field names from database vs internal use
        const rating = row.overall_rating ?? row.rating ?? 0;
        const playtime = row.play_duration_seconds ?? row.playtime_seconds ?? 0;
        const crashes = row.crash_count ?? 0;

        totalRating += rating;
        totalPlaytime += playtime;
        if (crashes > 0) sessionsWithCrash++;

        const r = Math.round(rating);
        if (r >= 1 && r <= 5) {
            ratingDistribution[r]++;
        }
    });

    return {
        testers_count: testersCount,
        average_rating: parseFloat((totalRating / testersCount).toFixed(2)),
        rating_distribution: ratingDistribution,
        average_playtime_seconds: Math.round(totalPlaytime / testersCount),
        crash_rate: parseFloat(((sessionsWithCrash / testersCount) * 100).toFixed(2))
    };
}
