#include "crow.h"
#include <mutex>
#include <string>
#include <unordered_map>
#include <vector>

int main() {
    crow::SimpleApp app;

    std::mutex progress_mutex;
    std::string saved_progress;
    std::unordered_map<std::string, std::vector<std::string>> room_clues = {
        {"prologue", {"broken window", "crooked painting"}},
        {"upstairs", {}},
        {"bedroom", {"suitcase", "cracked painting", "lamp"}},
        {"balcony", {}},
        {"kitchen", {}},
        {"backyard", {}},
        {"mainHall", {}},
        {"basement", {}},
        {"diningRoom", {"table", "pantry"}},
        {"livingRoom", {"tv", "couch", "chimney"}}
    };

    CROW_ROUTE(app, "/health").methods(crow::HTTPMethod::GET)
    ([] {
        crow::json::wvalue body;
        body["status"] = "ok";

        crow::response response(200, body.dump());
        response.set_header("Content-Type", "application/json");
        return response;
    });

    CROW_ROUTE(app, "/rooms/<string>/clues").methods(crow::HTTPMethod::GET)
    ([&room_clues] (std::string room) {
        auto found = room_clues.find(room);
        if (found == room_clues.end()) {
            crow::json::wvalue body;
            body["error"] = "Room not found";

            crow::response response(404, body.dump());
            response.set_header("Content-Type", "application/json");
            response.set_header("Access-Control-Allow-Origin", "*");
            return response;
        }

        crow::json::wvalue::list clues;
        for (const std::string& clue : found->second) {
            clues.push_back(clue);
        }

        crow::json::wvalue body;
        body["room"] = room;
        body["clues"] = std::move(clues);

        crow::response response(200, body.dump());
        response.set_header("Content-Type", "application/json");
        response.set_header("Access-Control-Allow-Origin", "*");
        return response;
    });

    CROW_ROUTE(app, "/room/<string>/clues").methods(crow::HTTPMethod::GET)
    ([&room_clues] (std::string room) {
        auto found = room_clues.find(room);
        if (found == room_clues.end()) {
            crow::json::wvalue body;
            body["error"] = "Room not found";

            crow::response response(404, body.dump());
            response.set_header("Content-Type", "application/json");
            response.set_header("Access-Control-Allow-Origin", "*");
            return response;
        }

        crow::json::wvalue::list clues;
        for (const std::string& clue : found->second) {
            clues.push_back(clue);
        }

        crow::json::wvalue body;
        body["room"] = room;
        body["clues"] = std::move(clues);

        crow::response response(200, body.dump());
        response.set_header("Content-Type", "application/json");
        response.set_header("Access-Control-Allow-Origin", "*");
        return response;
    });

    CROW_ROUTE(app, "/clues/<string>").methods(crow::HTTPMethod::GET)
    ([&room_clues] (std::string room) {
        auto found = room_clues.find(room);
        if (found == room_clues.end()) {
            crow::json::wvalue body;
            body["error"] = "Room not found";

            crow::response response(404, body.dump());
            response.set_header("Content-Type", "application/json");
            response.set_header("Access-Control-Allow-Origin", "*");
            return response;
        }

        crow::json::wvalue::list clues;
        for (const std::string& clue : found->second) {
            clues.push_back(clue);
        }

        crow::json::wvalue body;
        body["room"] = room;
        body["clues"] = std::move(clues);

        crow::response response(200, body.dump());
        response.set_header("Content-Type", "application/json");
        response.set_header("Access-Control-Allow-Origin", "*");
        return response;
    });

    CROW_ROUTE(app, "/progress").methods(crow::HTTPMethod::POST)
    ([&progress_mutex, &saved_progress] (const crow::request& request) {
        crow::json::rvalue progress = crow::json::load(request.body);
        if (!progress) {
            crow::json::wvalue body;
            body["error"] = "Invalid JSON";

            crow::response response(400, body.dump());
            response.set_header("Content-Type", "application/json");
            response.set_header("Access-Control-Allow-Origin", "*");
            return response;
        }

        {
            std::lock_guard<std::mutex> lock(progress_mutex);
            saved_progress = request.body;
        }

        crow::json::wvalue body;
        body["saved"] = true;

        crow::response response(200, body.dump());
        response.set_header("Content-Type", "application/json");
        response.set_header("Access-Control-Allow-Origin", "*");
        return response;
    });

    CROW_ROUTE(app, "/save-progress").methods(crow::HTTPMethod::POST)
    ([&progress_mutex, &saved_progress] (const crow::request& request) {
        crow::json::rvalue progress = crow::json::load(request.body);
        if (!progress) {
            crow::json::wvalue body;
            body["error"] = "Invalid JSON";

            crow::response response(400, body.dump());
            response.set_header("Content-Type", "application/json");
            response.set_header("Access-Control-Allow-Origin", "*");
            return response;
        }

        {
            std::lock_guard<std::mutex> lock(progress_mutex);
            saved_progress = request.body;
        }

        crow::json::wvalue body;
        body["saved"] = true;

        crow::response response(200, body.dump());
        response.set_header("Content-Type", "application/json");
        response.set_header("Access-Control-Allow-Origin", "*");
        return response;
    });

    CROW_ROUTE(app, "/progress").methods(crow::HTTPMethod::GET)
    ([&progress_mutex, &saved_progress] {
        std::lock_guard<std::mutex> lock(progress_mutex);

        if (saved_progress.empty()) {
            crow::json::wvalue body;
            body["saved"] = false;

            crow::response response(200, body.dump());
            response.set_header("Content-Type", "application/json");
            response.set_header("Access-Control-Allow-Origin", "*");
            return response;
        }

        crow::response response(200, saved_progress);
        response.set_header("Content-Type", "application/json");
        response.set_header("Access-Control-Allow-Origin", "*");
        return response;
    });

    app.port(18080).multithreaded().run();

}

