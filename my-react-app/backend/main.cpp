#include <iostream>
#include "EvidenceTracker.h"

const char *endingName(Ending e)
{
    if (e == Ending::Good)
        return "Good";
    if (e == Ending::Neutral)
        return "Neutral";
    return "Bad";
}

int main()
{
    EvidenceTracker tracker;
    std::cout << "start: " << tracker.count() << " " << endingName(tracker.determineEnding()) << std::endl;
    tracker.addEvidence("fingerprints");
    std::cout << "same clue again counted as new? " << tracker.addEvidence("fingerprints") << std::endl;
    tracker.addEvidence("screwdriver");
    tracker.addEvidence("letter");
    std::cout << "3 pieces: " << endingName(tracker.determineEnding()) << std::endl;
    tracker.addEvidence("a");
    tracker.addEvidence("b");
    tracker.addEvidence("c");
    std::cout << "6 pieces: " << endingName(tracker.determineEnding()) << std::endl;
}