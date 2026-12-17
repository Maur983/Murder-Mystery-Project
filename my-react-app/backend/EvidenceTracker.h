#ifndef EVIDENCETRACKER_H
#define EVIDENCETRACKER_H

#include <set>
#include <string>

enum class Ending
{
    Bad,
    Neutral,
    Good
};

class EvidenceTracker
{
public:
    // Placeholder thresholds: change these two numbers when the team decides.
    explicit EvidenceTracker(int neutralThreshold = 3, int goodThreshold = 6);

    bool addEvidence(const std::string &evidenceId);
    bool hasEvidence(const std::string &evidenceId) const;
    int count() const;
    Ending determineEnding() const;

private:
    std::set<std::string> found_;
    int neutralThreshold_;
    int goodThreshold_;
};

#endif // EVIDENCETRACKER_H