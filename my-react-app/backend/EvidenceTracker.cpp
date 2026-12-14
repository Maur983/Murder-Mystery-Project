#include "EvidenceTracker.h"

EvidenceTracker::EvidenceTracker(int neutralThreshold, int goodThreshold)
    : neutralThreshold_(neutralThreshold), goodThreshold_(goodThreshold) {}

bool EvidenceTracker::addEvidence(const std::string &evidenceId)
{
    return found_.insert(evidenceId).second;
}

bool EvidenceTracker::hasEvidence(const std::string &evidenceId) const
{
    return found_.count(evidenceId) > 0;
}

int EvidenceTracker::count() const
{
    return static_cast<int>(found_.size());
}

Ending EvidenceTracker::determineEnding() const
{
    if (count() >= goodThreshold_)
    {
        return Ending::Good;
    }
    if (count() >= neutralThreshold_)
    {
        return Ending::Neutral;
    }
    return Ending::Bad;
}