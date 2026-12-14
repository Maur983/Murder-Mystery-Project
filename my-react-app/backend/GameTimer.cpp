#include "GameTimer.h"

GameTimer::GameTimer(int totalSeconds)
    : totalSeconds_(totalSeconds), running_(false) {}

void GameTimer::start()
{
    startTime_ = std::chrono::steady_clock::now();
    running_ = true;
}

int GameTimer::remainingSeconds() const
{
    if (!running_)
    {
        return totalSeconds_;
    }
    int elapsed = static_cast<int>(
        std::chrono::duration_cast<std::chrono::seconds>(
            std::chrono::steady_clock::now() - startTime_)
            .count());
    int remaining = totalSeconds_ - elapsed;
    if (remaining < 0)
    {
        return 0;
    }
    return remaining;
}

bool GameTimer::isRunning() const
{
    return running_;
}

bool GameTimer::isExpired() const
{
    return running_ && remainingSeconds() == 0;
}