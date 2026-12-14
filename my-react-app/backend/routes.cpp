#include "crow.h"

int main() {
    crow::SimpleApp app;

    CROW_ROUTE(app, "/health").methods(crow::HTTPMethod::GET)
    ([] {
        crow::json::wvalue body;
        body["status"] = "ok";

        crow::response response(200, body.dump());
        response.set_header("Content-Type", "application/json");
        return response;
    });

    app.port(18080).multithreaded().run();

}

