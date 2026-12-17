#ifndef GAMETIMER_H
#define GAMETIMER_H

#include <chrono>

class GameTimer
{
public:
    explicit GameTimer(int totalSeconds);

    void start();
    int remainingSeconds() const;
    bool isRunning() const;
    bool isExpired() const;

private:
    int totalSeconds_;
    bool running_;
    std::chrono::steady_clock::time_point startTime_;
};

#endif // GAMETIMER_H