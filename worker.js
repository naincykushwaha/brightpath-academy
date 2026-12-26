
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const headers = {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          ...headers,
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type"
        }
      });
    }

    try {
      // Get previous chat messages
      if (url.pathname === "/api/history" && request.method === "GET") {
        const result = await env.DB.prepare(
          "SELECT id, role, message, created_at FROM chat_messages ORDER BY id DESC LIMIT 50"
        ).all();

        return Response.json(
          { messages: result.results.reverse() },
          { headers }
        );
      }

      // Save chat message and assistant reply
      if (url.pathname === "/api/chat" && request.method === "POST") {
        const body = await request.json();
        const message = String(body.message || "").trim();

        if (!message || message.length > 1000) {
          return Response.json(
            { error: "Message must be between 1 and 1000 characters." },
            { status: 400, headers }
          );
        }

        const text = message.toLowerCase();
        let reply;

        if (text.includes("course")) {
          reply = "We offer Web Development, AI and Data Analytics courses.";
        } else if (text.includes("fee") || text.includes("price")) {
          reply = "Please submit an enquiry so our team can share course fee details.";
        } else if (text.includes("admission")) {
          reply = "You can submit your details through our admission enquiry form.";
        } else if (text.includes("hello") || text.includes("hi")) {
          reply = "Hello! Welcome to BrightPath Academy. How can I help you?";
        } else {
          reply = "Thank you for contacting BrightPath Academy! Ask me about courses, fees or admissions.";
        }

        await env.DB.prepare(
          "INSERT INTO chat_messages (role, message) VALUES (?, ?)"
        ).bind("user", message).run();

        await env.DB.prepare(
          "INSERT INTO chat_messages (role, message) VALUES (?, ?)"
        ).bind("assistant", reply).run();

        return Response.json({ reply }, { headers });
      }

      // Save admission enquiry
      if (url.pathname === "/api/enquiry" && request.method === "POST") {
        const body = await request.json();

        const name = String(body.name || "").trim();
        const email = String(body.email || "").trim();
        const course = String(body.course || "").trim();

        if (!name || name.length > 100 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            email.length > 254 || !course || course.length > 100) {
          return Response.json(
            { error: "Please enter valid enquiry details." },
            { status: 400, headers }
          );
        }

        await env.DB.prepare(
          "INSERT INTO enquiries (name, email, course) VALUES (?, ?, ?)"
        ).bind(name, email, course).run();

        return Response.json(
          { success: true, message: "Enquiry saved successfully." },
          { headers }
        );
      }

      return env.ASSETS.fetch(request);

    } catch (error) {
      return Response.json(
        { error: "Something went wrong. Please try again." },
        { status: 500, headers }
      );
    }
  }
};
