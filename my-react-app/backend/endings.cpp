#include "crow.h"
#include "player.h"

int main() {
    crow::SimpleApp app;

    CROW_ROUTE(app, "/endings").methods(crow::HTTPMethod::GET)
    ([] {
        double final_score = Player::getInstance().get_score();
        crow::json::wvalue response;
        response["score"] = final_score;
        if (final_score >= 25.0) {
            response["ending"] = "good";
            response["message"] = "You achieved the Good Ending!";
        } 
        else if (final_score >= 15.0) {
            response["ending"] = "neutral";
            response["message"] = "You achieved the Neutral Ending.";
        } 
        else {
            response["ending"] = "bad";
            response["message"] = "You achieved the Bad Ending.";
        }
        return response;
    });
    app.port(18080).multithreaded().run();
}
