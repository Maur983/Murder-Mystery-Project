#include "player.h"

Player& Player::getInstance() {
    static Player instance;
    return instance;
}

double Player::get_score() const {
  return _score;
}

void Player::add_score(double added){
    _score+=added;
}
