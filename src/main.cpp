#include <array>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

struct Player {
    int number;
    std::string name;
};

struct Event {
    std::string time;
    std::string label;
};

struct Clip {
    std::string start;
    std::string end;
};

struct Match {
    std::string title;
    std::string date;
    std::string homeTeam;
    std::string awayTeam;
    std::vector<Player> homePlayers;
    std::vector<Player> awayPlayers;
    std::vector<Event> events;
    std::vector<Clip> clips;
};

struct Point {
    int x;
    int y;
};

enum class Section {
    None,
    HomePlayers,
    AwayPlayers,
    Events,
    Clips
};

std::string trim(const std::string& value) {
    const auto first = value.find_first_not_of(" \t\r\n");
    if (first == std::string::npos) return "";
    const auto last = value.find_last_not_of(" \t\r\n");
    return value.substr(first, last - first + 1);
}

bool startsWith(const std::string& value, const std::string& prefix) {
    return value.rfind(prefix, 0) == 0;
}

std::string escapeHtml(const std::string& value) {
    std::string result;
    result.reserve(value.size());
    for (char character : value) {
        switch (character) {
            case '&': result += "&amp;"; break;
            case '<': result += "&lt;"; break;
            case '>': result += "&gt;"; break;
            case '"': result += "&quot;"; break;
            case '\'': result += "&#039;"; break;
            default: result += character; break;
        }
    }
    return result;
}

Match parseMatch(std::istream& input) {
    Match match;
    Section section = Section::None;
    std::string line;

    while (std::getline(input, line)) {
        line = trim(line);
        if (line.empty()) continue;

        if (startsWith(line, "Partita:")) {
            match.title = trim(line.substr(8));
            continue;
        }
        if (startsWith(line, "Data:")) {
            match.date = trim(line.substr(5));
            continue;
        }
        if (startsWith(line, "Casa:")) {
            match.homeTeam = trim(line.substr(5));
            continue;
        }
        if (startsWith(line, "Fuori:")) {
            match.awayTeam = trim(line.substr(6));
            continue;
        }
        if (startsWith(line, "Giocatori casa:")) {
            section = Section::HomePlayers;
            continue;
        }
        if (startsWith(line, "Giocatori fuori:")) {
            section = Section::AwayPlayers;
            continue;
        }
        if (startsWith(line, "Eventi:")) {
            section = Section::Events;
            continue;
        }
        if (startsWith(line, "Tagli:")) {
            section = Section::Clips;
            continue;
        }

        if (section == Section::HomePlayers || section == Section::AwayPlayers) {
            std::istringstream stream(line);
            Player player{};
            if (stream >> player.number) {
                std::getline(stream, player.name);
                player.name = trim(player.name);
                if (section == Section::HomePlayers) {
                    match.homePlayers.push_back(player);
                } else {
                    match.awayPlayers.push_back(player);
                }
            }
            continue;
        }

        if (section == Section::Events) {
            std::istringstream stream(line);
            Event event{};
            stream >> event.time;
            std::getline(stream, event.label);
            event.label = trim(event.label);
            match.events.push_back(event);
            continue;
        }

        if (section == Section::Clips) {
            const auto separator = line.find(" - ");
            if (separator != std::string::npos) {
                match.clips.push_back({
                    trim(line.substr(0, separator)),
                    trim(line.substr(separator + 3))
                });
            }
        }
    }

    return match;
}

std::string createPitch(const std::string& teamName, const std::vector<Player>& players) {
    const std::array<Point, 11> positions = {{
        {150, 360},
        {50, 280}, {110, 280}, {190, 280}, {250, 280},
        {70, 180}, {150, 180}, {230, 180},
        {70, 80}, {150, 80}, {230, 80}
    }};

    std::ostringstream svg;
    svg << "<svg viewBox=\"0 0 300 400\" role=\"img\">";
    svg << "<rect x=\"5\" y=\"5\" width=\"290\" height=\"390\" fill=\"#166534\" stroke=\"#dcfce7\"/>";
    svg << "<line x1=\"5\" y1=\"200\" x2=\"295\" y2=\"200\" stroke=\"#dcfce7\"/>";
    svg << "<circle cx=\"150\" cy=\"200\" r=\"30\" fill=\"none\" stroke=\"#dcfce7\"/>";
    svg << "<rect x=\"75\" y=\"5\" width=\"150\" height=\"55\" fill=\"none\" stroke=\"#dcfce7\"/>";
    svg << "<rect x=\"75\" y=\"340\" width=\"150\" height=\"55\" fill=\"none\" stroke=\"#dcfce7\"/>";
    svg << "<text x=\"150\" y=\"18\" text-anchor=\"middle\" fill=\"#dcfce7\" font-size=\"14\">"
        << escapeHtml(teamName) << "</text>";

    auto drawUnitLine = [&](std::size_t start, std::size_t end) {
        if (players.size() <= end) return;
        for (std::size_t index = start + 1; index <= end; ++index) {
            const auto& from = positions[index - 1];
            const auto& to = positions[index];
            svg << "<line x1=\"" << from.x << "\" y1=\"" << from.y
                << "\" x2=\"" << to.x << "\" y2=\"" << to.y
                << "\" stroke=\"#facc15\" stroke-width=\"2\"/>";
        }
    };

    if (players.size() >= 5) drawUnitLine(1, 4);
    if (players.size() >= 8) drawUnitLine(5, 7);
    if (players.size() >= 11) drawUnitLine(8, 10);

    for (std::size_t index = 0; index < players.size() && index < positions.size(); ++index) {
        const auto& position = positions[index];
        svg << "<circle cx=\"" << position.x << "\" cy=\"" << position.y
            << "\" r=\"10\" fill=\"#38bdf8\" stroke=\"#ffffff\" stroke-width=\"1.5\"/>";
        svg << "<text x=\"" << position.x << "\" y=\"" << position.y + 22
            << "\" text-anchor=\"middle\" fill=\"#dcfce7\" font-size=\"10\">"
            << escapeHtml(std::to_string(players[index].number) + " " + players[index].name)
            << "</text>";
    }

    svg << "</svg>";
    return svg.str();
}

std::string createReport(const Match& match) {
    std::ostringstream html;
    html << "<!doctype html><html lang=\"it\"><head><meta charset=\"utf-8\">";
    html << "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">";
    html << "<title>Report partita</title><style>";
    html << "body{font-family:system-ui,sans-serif;background:#0f172a;color:#e2e8f0;margin:24px;}";
    html << "h1,h2{color:#e2e8f0;}p,li,td,th{color:#cbd5e1;}";
    html << ".pitches{display:flex;gap:16px;flex-wrap:wrap;}";
    html << ".pitches svg{width:300px;height:auto;background:#166534;border-radius:8px;}";
    html << "table{border-collapse:collapse;width:100%;}th,td{border-bottom:1px solid #334155;padding:8px;text-align:left;}";
    html << "th{color:#94a3b8;}";
    html << "</style></head><body>";
    html << "<h1>Report partita</h1>";
    html << "<p><strong>Partita:</strong> " << escapeHtml(match.title) << "</p>";
    html << "<p><strong>Data:</strong> " << escapeHtml(match.date) << "</p>";
    html << "<h2>Formazioni</h2><div class=\"pitches\">";
    html << createPitch(match.homeTeam, match.homePlayers);
    html << createPitch(match.awayTeam, match.awayPlayers);
    html << "</div>";
    html << "<h2>Eventi</h2><table><thead><tr><th>Tempo</th><th>Evento</th></tr></thead><tbody>";
    for (const auto& event : match.events) {
        html << "<tr><td>" << escapeHtml(event.time) << "</td><td>" << escapeHtml(event.label) << "</td></tr>";
    }
    html << "</tbody></table>";
    html << "<h2>Tagli manuali</h2><ul>";
    for (const auto& clip : match.clips) {
        html << "<li>" << escapeHtml(clip.start) << " – " << escapeHtml(clip.end) << "</li>";
    }
    html << "</ul><p><em>Prototype C++: tracking automatico e taglio MP4 non inclusi.</em></p>";
    html << "</body></html>";
    return html.str();
}

int main(int argc, char* argv[]) {
    const std::string inputPath = argc > 1 ? argv[1] : "samples/partita_esempio.txt";
    std::ifstream input(inputPath);
    if (!input) {
        std::cerr << "Impossibile aprire il file: " << inputPath << "\n";
        return 1;
    }

    const Match match = parseMatch(input);
    const std::string report = createReport(match);
    std::ofstream output("report.html");
    if (!output) {
        std::cerr << "Impossibile creare report.html\n";
        return 1;
    }
    output << report;
    std::cout << "Report generato: report.html\n";
    return 0;
}
