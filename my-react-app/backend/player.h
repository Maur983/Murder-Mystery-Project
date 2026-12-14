#ifndef PLAYERS_H
#define PLAYERS_H

class Player {
private:
    double _score;
    Player() : _score(0.0) {}
    // Prevent copying so all files share the exact same instance
    Player(const Player&) = delete;
    Player& operator=(const Player&) = delete;

protected:
    ~Player() = default;

public:
    static Player& getInstance();
    double get_score() const;
    void add_score(double added);
};

#endif
