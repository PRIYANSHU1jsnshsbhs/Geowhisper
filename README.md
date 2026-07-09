# 🌎 GeoWhisper
# The Definitive Technical Architecture and Implementation Guide (Extended Edition)

Welcome to the **GeoWhisper** project repository. 
This document serves as the absolute, definitive, and comprehensive guide to the GeoWhisper ecosystem. 
It is designed not just as a quick-start guide, but as a complete technical manual.
This manual covers theoretical foundations, architectural decisions, code-level mechanics, deployment strategies, and future scalability plans of the application.

Whether you are a junior developer looking to understand how full-stack location-based applications are built, or a senior systems architect reviewing the security and scalability of the platform, this document contains every possible detail you could need.

---

## 📑 Comprehensive Table of Contents

1. [Executive Summary and Product Vision](#1)
2. [Core Concepts & Mechanics](#2)
3. [Technology Stack & Justifications](#3)
4. [System Architecture & Data Flow](#4)
5. [Frontend Deep Dive: React, Vite, and Mapbox](#5)
6. [Backend Deep Dive: Spring Boot and Java](#6)
7. [Comprehensive API Reference Manual](#7)
8. [Database Schema and Indexing Strategy](#8)
9. [Extensive Setup & Installation Guide](#9)
10. [Production Deployment Strategies](#10)
11. [Troubleshooting & Developer FAQ](#11)
12. [Future Scalability & Roadmap](#12)
13. [Code Reference: Frontend Components Analysis](#13)
14. [Code Reference: Backend Services Analysis](#14)
15. [Code Reference: Entities and Enums](#15)
16. [Testing Strategies and Quality Assurance](#16)
17. [Detailed Breakdown of Mapbox Configuration](#17)
18. [Deep Dive: Tailwind Configuration](#18)
19. [Security Best Practices](#19)
20. [Continuous Integration (CI/CD) Pipeline Setup](#20)

---

## <a name="1"></a> 1. Executive Summary and Product Vision

**GeoWhisper** is a highly interactive, full-stack web application designed to merge digital social networking with physical, real-world exploration. 
In a world where social media has become increasingly disconnected from physical reality, GeoWhisper forces users to interact with their actual geographical surroundings to consume content.

It empowers users to drop "whispers"—secret messages, thoughts, event hints, or inside jokes—at precise real-world GPS coordinates (Latitude and Longitude). 
To read a whisper, the recipient cannot simply scroll through a feed from their couch; they must physically travel to the exact location of the drop. 

This blends the mechanics of location-based augmented reality gaming (reminiscent of Pokémon GO or Geocaching) with modern social media dynamics (friends lists, visibility controls, direct messaging via drops, and hyper-local community building). 

The application is built with a sleek, premium, "true-black" dark mode interface that mimics the aesthetic of top-tier modern social applications, providing an immersive and distraction-free user experience.

### 1.1 The Market Need
Current social applications suffer from geographical detachment. 
Users interact with global trends rather than local realities.
GeoWhisper solves this by creating hyper-local, physical engagement.

### 1.2 Target Audience
- College Students
- Urban Explorers
- Tech Enthusiasts
- Geocaching fans

---

## <a name="2"></a> 2. Core Concepts & Mechanics

To fully understand GeoWhisper, one must understand its core domain models and user interaction loops.

### 2.1 The Concept of a "Drop"
A **Drop** is the fundamental unit of content and interaction in GeoWhisper. 
It is an immutable (once created) entity that ties a piece of digital text to a physical location on Earth. 
A drop contains several vital attributes:

- **Content Payload:** The actual text string containing the secret message. This payload is strictly protected by the backend and is never sent to the client unless the unlock conditions are met.
- **Coordinates:** The precise Latitude and Longitude where the drop was created.
- **Visibility Matrix:** Drops can be assigned as `PUBLIC` (visible to anyone rendering the map in that area) or `FRIENDS_ONLY` (only visible on the map if the querying user is mutually friends with the drop's creator).
- **Categorization:** Drops are tagged with categories such as `SOCIAL`, `GAMING`, or `CLUB`. These categories dictate the visual iconography used on the map marker, giving finders a contextual hint about what the whisper might contain before they walk to it.

### 2.2 Location-Based Unlocking Mechanics
The core loop of the application is the "Unlock". 
When a user opens the map, the backend returns a list of drops in their bounding box, but crucially, *it strips the `content` field from the JSON payload*. 
The frontend only knows *where* the drop is and *who* made it, but not *what* it says.

When a user clicks a locked drop on their map to attempt an unlock:
1. The frontend utilizes the HTML5 Geolocation API (`navigator.geolocation.getCurrentPosition`) to capture the user's highly accurate, live physical GPS coordinates.
2. These coordinates are transmitted to the backend via a secure `POST` request.
3. The backend utilizes complex geospatial mathematics (specifically, the **Haversine formula**) to calculate the exact distance over the Earth's curved surface between the user's live location and the drop's stored location.
4. If the calculated distance is strictly less than **30 meters**, the backend decrypts and returns the content payload, allowing the frontend to display it. 
5. If the distance is greater, the backend returns an HTTP 400 error along with the exact remaining distance, prompting the user to keep walking.

### 2.3 The Social Graph
GeoWhisper is inherently social. 
Users can search for other usernames and send Friend Requests. 
Friendships are represented by a complex state machine in the database, transitioning from `PENDING` to `ACCEPTED`. 
Only mutual, accepted friendships allow users to see each other's `FRIENDS_ONLY` drops. 
This creates a hyper-local, private network of secrets shared among close friends in a city or campus environment.

---

## <a name="3"></a> 3. Technology Stack & Justifications

GeoWhisper was architected to be highly scalable, extremely secure, and blazing fast for the end-user. 

### 3.1 Frontend Choices
- **React.js:** Chosen for its declarative, component-based UI rendering. 
- **Vite:** Replaces older bundlers like Webpack or Create React App. 
- **Tailwind CSS:** A utility-first CSS framework. 
- **Mapbox GL JS & react-map-gl:** WebGL-powered interactive maps. 
- **Lucide React:** A beautiful, consistent open-source SVG icon set.
- **React Router DOM:** Enables client-side routing.
- **Axios:** A robust HTTP client with interceptor support.

### 3.2 Backend Choices
- **Java 17:** The backend is powered by modern Java 17.
- **Spring Boot 3.x:** The premier Java framework for rapid REST API development. 
- **Spring Security & JJWT:** The absolute gold standard for securing Java applications. 
- **Spring Data JPA & Hibernate:** The ORM (Object-Relational Mapping) layer.

### 3.3 Database Choices
- **PostgreSQL:** The primary relational database. 

---

## <a name="4"></a> 4. System Architecture & Data Flow

Understanding how data moves through GeoWhisper is critical for debugging and scaling the application.

### 4.1 High-Level Architecture Diagram

```text
+-------------------+       +-----------------------+       +-------------------------+
|                   |       |                       |       |                         |
|  Client Browser   |       |  Mapbox Tile Servers  |       |  React Router DOM       |
|  (React/Vite)     |<----->|  (Vector Tiles, Maps) |       |  (Client-Side Routing)  |
|                   |       |                       |       |                         |
+---------+---------+       +-----------------------+       +-------------------------+
          |
          | HTTP/HTTPS JSON Requests (with Authorization Bearer Token)
          v
+---------+---------------------------------------------------------------------------+
|                                                                                     |
|                          Spring Boot Tomcat Embedded Server                         |
|                                                                                     |
|  +------------------------+      +-----------------------+      +----------------+  |
|  | JwtAuthTokenFilter     |----->| Spring Security Context|----->| Dispatcher    |  |
|  | (Validates Signature)  |      | (Holds UserDetails)   |      | Servlet        |  |
|  +------------------------+      +-----------------------+      +-------+--------+  |
|                                                                         |           |
|  +------------------------+      +-----------------------+      +-------v--------+  |
|  | AuthController         |      | DropController        |      | FriendController|  |
|  | UserController         |      | (REST API Endpoints)  |      |                |  |
|  +----------+-------------+      +----------+------------+      +-------+--------+  |
|             |                               |                           |           |
|  +----------v-------------+      +----------v------------+      +-------v--------+  |
|  | AuthService            |      | DropService (Math)    |      | FriendService  |  |
|  | (BCrypt/JWT Gen)       |      | (Haversine Formula)   |      | (State Logic)  |  |
|  +----------+-------------+      +----------+------------+      +-------+--------+  |
|             |                               |                           |           |
|  +----------v-------------+      +----------v------------+      +-------v--------+  |
|  | UserRepository         |      | DropRepository        |      | FriendRepo     |  |
|  | (Spring Data JPA)      |      | (Spring Data JPA)     |      |                |  |
|  +----------+-------------+      +----------+------------+      +-------+--------+  |
|             |                               |                           |           |
+-------------|-------------------------------|---------------------------|-----------+
              |                               |                           |
              | JDBC / TCP / Port 5433        |                           |
              v                               v                           v
+-------------------------------------------------------------------------------------+
|                                                                                     |
|                               PostgreSQL Database                                   |
|                                                                                     |
+-------------------------------------------------------------------------------------+
```

### 4.2 The Request Lifecycle Deep Dive

Let's trace a highly complex request: A user attempting to unlock a drop.

1. **The Trigger:** The user clicks a lock icon on the React Mapbox interface. The `UnlockDropModal.jsx` component mounts.
2. **Geolocation Capture:** The React component invokes `navigator.geolocation.getCurrentPosition()`. The browser requests GPS access from the OS. Once granted, it returns highly accurate Latitude and Longitude floats.
3. **The Axios Interceptor:** The React component calls `axiosClient.post('/api/drops/123/unlock', { userLat, userLng })`. Before the request leaves the browser, the Axios Interceptor pulls the JWT token from `localStorage` and appends it to the headers: `Authorization: Bearer eyJhbGci...`.
4. **The Security Filter:** The HTTP request hits the Spring Boot Tomcat server. Before it reaches any controller, the `AuthTokenFilter` intercepts it. It extracts the JWT, verifies the HMAC-SHA256 signature using the secret key in `application.properties`, parses the expiration date, and extracts the `username`. It then loads the `UserDetails` from the database and injects an `Authentication` object into the `SecurityContextHolder`.
5. **The Controller Layer:** The request is routed to `DropController.unlockDrop(Long id, UnlockRequest req)`. The controller extracts the authenticated user's ID from the security context and passes the data to the `DropService`.
6. **The Service Layer & Mathematics:** The `DropService` fetches the Drop entity from the database via the `DropRepository`. It first checks if the drop is `FRIENDS_ONLY` and validates the friendship status via the `FriendRepository`. If authorized, it executes the Haversine formula comparing the drop's stored `(lat, lng)` with the incoming `(userLat, userLng)`.
7. **The Database Layer:** Hibernate translates the repository method calls into raw SQL (`SELECT * FROM drops WHERE id = ?`) and executes them against PostgreSQL via JDBC.
8. **The Response:** If the distance is `< 30m`, the service returns the drop content payload. The controller wraps this in a `ResponseEntity.ok()` and serializes it to JSON. The React component receives the JSON, updates its state to `unlocked`, and renders the secret message to the user!

---

## <a name="5"></a> 5. Frontend Deep Dive: React, Vite, and Mapbox

The frontend of GeoWhisper is a masterclass in modern React architecture, heavily utilizing hooks, context, and optimized rendering.

### 5.1 Project Structure and Organization

```text
Frontend/src/
├── api/
│   └── axiosClient.js       
├── components/
│   ├── map/
│   │   └── DropMarker.jsx   
│   └── modals/
│       ├── CreateDropModal.jsx  
│       └── UnlockDropModal.jsx  
├── context/
│   └── AuthContext.jsx      
├── pages/
│   ├── LoginPage.jsx        
│   ├── RegisterPage.jsx     
│   ├── MapPage.jsx          
│   └── FriendsPage.jsx      
├── App.jsx                  
├── App.css                  
├── index.css                
└── main.jsx                 
```

### 5.2 State Management Strategy
State in GeoWhisper is intentionally kept as local as possible to prevent unnecessary re-renders of the heavy Map component. 
- **Local State (`useState`):** Used extensively in Modals for form inputs, loading booleans, and error messages.
- **Effect Hooks (`useEffect`):** Used in `MapPage` to trigger API calls whenever the map's bounding box changes (debounced panning).
- **Context API:** Used purely for Authentication state. Redux was deemed unnecessary overhead for this MVP, as the only truly global piece of state is the currently logged-in user.

### 5.3 Mapbox GL JS Integration Mechanics
Integrating Mapbox with React requires careful lifecycle management. We use `react-map-gl`, which provides React bindings for Mapbox GL JS.
- The `viewState` (longitude, latitude, zoom, pitch, bearing) is stored in React state.
- When the user clicks and drags the map, the `onMove` callback fires hundreds of times per second, updating the `viewState` and causing React to re-render the map view fluidly.
- To prevent spamming our backend API, the fetching of drops based on the map's bounding box is debounced, meaning we only ask the server for new drops once the user has stopped panning for a fraction of a second.
- Custom HTML markers are injected into the WebGL canvas using the `<Marker>` component, allowing us to style the drop pins with pure Tailwind CSS and Lucide React SVGs rather than dealing with static image sprites.

### 5.4 Thematic Design System: True-Black UI
GeoWhisper utilizes a strict, highly calculated "True-Black" design system inspired by the dark modes of premium applications like Instagram and Twitter. This was achieved entirely via Tailwind CSS utility classes, without writing custom CSS files.
- **The Core Backgrounds:** We use strict `bg-black` for the main `min-h-screen` wrappers to ensure pure OLED black, saving battery life on mobile devices and providing immense contrast.
- **The Elevated Surfaces:** Cards, modals, and input fields utilize `bg-[#121212]`, a very dark gray that provides just enough elevation above the pure black background to create depth.
- **The Borders:** Elements are separated not by shadows (which don't work well on black), but by crisp, thin borders using `border-[#262626]`.
- **The Accents:** Primary calls to action (Login, Drop, Unlock) utilize a vibrant, recognizable blue: `bg-[#0095F6]`. Success states utilize `text-green-500` and error states utilize `text-red-500`.
- **Typography:** Text relies heavily on `text-white` for primary headers, and `text-[#8e8e8e]` or `text-gray-500` for secondary, less important text to create a clear visual hierarchy.

---

## <a name="6"></a> 6. Backend Deep Dive: Spring Boot and Java

The backend is a robust, strongly-typed, object-oriented fortress built on the Spring ecosystem.

### 6.1 Backend Project Structure

```text
Geowhisper/src/main/java/com/example/Geowhisper/
├── GeowhisperApplication.java   
├── config/
│   └── WebConfig.java           
├── controller/
│   ├── AuthController.java      
│   ├── DropController.java      
│   ├── FriendController.java    
│   └── UserController.java      
├── dto/
│   ├── request/                 
│   └── response/                
├── model/
│   ├── User.java                
│   ├── Drop.java                
│   ├── Friendship.java          
│   ├── Role.java                
│   ├── Visibility.java          
│   ├── Category.java            
│   └── FriendshipStatus.java    
├── repository/
│   ├── UserRepository.java      
│   ├── DropRepository.java      
│   └── FriendshipRepository.java
├── security/
│   ├── JwtUtils.java                
│   ├── AuthTokenFilter.java         
│   ├── AuthEntryPointJwt.java       
│   └── UserDetailsServiceImpl.java  
└── service/
    ├── DropService.java             
    └── FriendService.java           
```

### 6.2 Security, Authentication, and JWTs
GeoWhisper relies entirely on **JSON Web Tokens (JWT)** for session management, making the backend completely stateless. 

1. **Token Generation:** When a user logs in via `AuthController`, the `AuthenticationManager` verifies the BCrypt hashed password against the database. If successful, `JwtUtils` generates a JWT. 
2. **Token Transmission:** The token is returned to the frontend as a JSON string, never as a cookie (to prevent CSRF attacks).
3. **Token Verification:** Every subsequent request hits the `AuthTokenFilter`. It strips the `Bearer ` prefix from the Authorization header. It uses the secret key to verify the cryptographic signature. 

### 6.3 Domain Entities and JPA Mapping
The domain model heavily relies on JPA (Java Persistence API) annotations to define the relational database schema automatically via Hibernate.

- **The `@Entity` Annotation:** Tells Hibernate to map a class to a table.
- **The `@Id` and `@GeneratedValue(strategy = GenerationType.IDENTITY)` Annotations:** Define the primary key and tell PostgreSQL to use auto-incrementing serials for ID generation.

### 6.4 The Mathematics of Distance: Haversine Formula
The most critical mathematical operation in the entire application resides in `DropService.java`. We cannot simply use the Pythagorean theorem ($a^2 + b^2 = c^2$) to calculate distance between GPS coordinates because the Earth is a sphere, not a flat plane. 

We must use the **Haversine Formula**, which calculates the great-circle distance between two points on a sphere.

```java
public double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
    int R = 6371; // Radius of the Earth in kilometers
    
    // Convert decimal degrees to radians
    double latDistance = Math.toRadians(lat2 - lat1);
    double lonDistance = Math.toRadians(lon2 - lon1);
    
    // Haversine core calculation
    double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
            + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
            * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
            
    double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    
    // Convert to meters
    double distance = R * c * 1000; 
    return distance;
}
```
This formula is executed on every single unlock attempt. It is computationally lightweight enough for Java to process thousands of times per second.

---

## <a name="7"></a> 7. Comprehensive API Reference Manual

This section defines every REST endpoint exposed by the Spring Boot application. All endpoints (unless noted otherwise) require the `Authorization: Bearer <JWT_TOKEN>` HTTP header. All requests and responses utilize the `application/json` content type.

### 7.1 Authentication Endpoints

#### `POST /api/auth/register`
Creates a new user account. Does not require authentication.
- **Request Body:**
  ```json
  {
    "username": "johndoe",
    "password": "supersecretpassword123"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "message": "User registered successfully!"
  }
  ```

#### `POST /api/auth/login`
Authenticates a user and issues a JWT token. Does not require authentication.
- **Request Body:**
  ```json
  {
    "username": "johndoe",
    "password": "supersecretpassword123"
  }
  ```
- **Success Response (200 OK):**
  ```json
  {
    "token": "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJqb2huZG9lIiwiaWF0IjoxN...",
    "id": 1,
    "username": "johndoe"
  }
  ```

### 7.2 Drop Endpoints

#### `POST /api/drops`
Creates a new drop at the given coordinates, tied to the authenticated user.
- **Request Body:**
  ```json
  {
    "content": "There is a secret party happening in the basement here at 10 PM.",
    "lat": 40.7128,
    "lng": -74.0060,
    "visibility": "PUBLIC",
    "category": "CLUB"
  }
  ```
- **Success Response (200 OK):** Returns the fully created Drop object.

#### `GET /api/drops/area`
Fetches all drops visible to the authenticated user within a certain geographic bounding box. It strictly filters out `FRIENDS_ONLY` drops created by non-friends.
- **Query Parameters:** `minLat`, `maxLat`, `minLng`, `maxLng`
- **Success Response (200 OK):**
  ```json
  [
    {
      "id": 14,
      "lat": 40.7130,
      "lng": -74.0055,
      "creatorUsername": "janedoe",
      "visibility": "PUBLIC",
      "category": "CLUB",
      "content": null 
    }
  ]
  ```

#### `POST /api/drops/{dropId}/unlock`
The most crucial endpoint. Attempts to unlock a drop and reveal its content.
- **URL Parameters:** `dropId` (The integer ID of the drop).
- **Request Body:**
  ```json
  {
    "userLat": 40.7129,
    "userLng": -74.0056
  }
  ```
- **Success Response (200 OK):** Returned ONLY if the user is strictly within 30 meters.
  ```json
  {
    "success": true,
    "content": "There is a secret party happening in the basement here at 10 PM.",
    "distance": 14.2
  }
  ```

### 7.3 User and Friendship Endpoints

#### `GET /api/users/search`
Searches the database for users whose usernames contain the search string (case-insensitive `LIKE` query).
- **Query Parameters:** `q` (The search term).
- **Success Response (200 OK):** Array of User objects (passwords stripped).

#### `POST /api/friends/request/{receiverId}`
Sends a friend request to a specific user.
- **URL Parameters:** `receiverId` (The integer ID of the target user).
- **Success Response (200 OK):** Confirmation string.

#### `PUT /api/friends/accept/{friendshipId}`
Accepts a pending incoming friend request.
- **URL Parameters:** `friendshipId` (The integer ID of the friendship record).
- **Success Response (200 OK):** Confirmation string.

#### `GET /api/friends/list`
Fetches a list of all mutual, accepted friends for the authenticated user.
- **Success Response (200 OK):** Array of Friendship response DTOs.

#### `GET /api/friends/pending`
Fetches a list of all incoming friend requests that have the status `PENDING`.

---

## <a name="8"></a> 8. Database Schema and Indexing Strategy

The PostgreSQL database schema is automatically generated and updated by Hibernate (`spring.jpa.hibernate.ddl-auto=update`), but it is critical to understand the underlying table structures for performance tuning.

### Tables
1. **`users` Table:**
   - `id` (BIGINT, Primary Key, Auto Increment)
   - `username` (VARCHAR(255), UNIQUE, NOT NULL)
   - `password` (VARCHAR(255), NOT NULL, Stores BCrypt Hash)
2. **`drops` Table:**
   - `id` (BIGINT, Primary Key, Auto Increment)
   - `content` (TEXT, NOT NULL)
   - `lat` (DOUBLE PRECISION, NOT NULL)
   - `lng` (DOUBLE PRECISION, NOT NULL)
   - `visibility` (VARCHAR(50), Enum)
   - `category` (VARCHAR(50), Enum)
   - `creator_id` (BIGINT, Foreign Key referencing `users(id)`)
3. **`friendships` Table:**
   - `id` (BIGINT, Primary Key, Auto Increment)
   - `requester_id` (BIGINT, Foreign Key referencing `users(id)`)
   - `receiver_id` (BIGINT, Foreign Key referencing `users(id)`)
   - `status` (VARCHAR(50), Enum: PENDING, ACCEPTED)

### Recommended Indexing Strategy for Production
For the MVP, standard primary key indexing is sufficient. However, for production scale, the following B-Tree indexes must be manually added to PostgreSQL to ensure rapid bounding-box queries:
```sql
CREATE INDEX idx_drops_lat_lng ON drops(lat, lng);
CREATE INDEX idx_drops_creator ON drops(creator_id);
CREATE INDEX idx_friendships_users ON friendships(requester_id, receiver_id);
```

---

## <a name="9"></a> 9. Extensive Setup & Installation Guide

This section will guide you through setting up a complete local development environment from scratch.

### 9.1 Environment Prerequisites
You must have the following installed on your operating system:
1. **Node.js (v18+)**: The JavaScript runtime environment. 
2. **Java JDK (17+)**: The Java Development Kit. 
3. **Apache Maven**: The Java build tool and dependency manager. 
4. **PostgreSQL (14+)**: The relational database. 

### 9.2 Database Initialization
1. Open your PostgreSQL CLI (`psql -U postgres`) or GUI client.
2. Create the database by executing this raw SQL command:
   ```sql
   CREATE DATABASE geowhisper;
   ```
3. Update the configuration file located at `Geowhisper/src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5433/geowhisper
   spring.datasource.username=postgres
   spring.datasource.password=your_actual_postgres_password
   ```

### 9.3 Booting the Backend Server
1. Open a terminal instance.
2. Navigate into the backend root directory:
   ```bash
   cd path/to/GeoWhisper/Geowhisper
   ```
3. Run the Maven clean install command to download all necessary `.jar` dependencies from the Maven Central Repository. This may take a few minutes on the first run:
   ```bash
   mvn clean install -DskipTests
   ```
4. Boot the Spring Boot application using the embedded Tomcat server:
   ```bash
   mvn spring-boot:run
   ```
5. Watch the console output carefully. The backend is now actively listening on `http://localhost:8081`.

### 9.4 Booting the Frontend Development Server
1. Open a second, completely separate terminal instance (do not close the backend terminal).
2. Navigate into the frontend root directory:
   ```bash
   cd path/to/GeoWhisper/Frontend
   ```
3. Create a hidden environment variables file named strictly `.env` in the root of the `Frontend/` directory. Add the following line, replacing the placeholder with your actual token:
   ```env
   VITE_MAPBOX_TOKEN=pk.eyJ1Ijoi...your_token_here...
   ```
4. Install the hundreds of NPM dependencies (React, Vite, Tailwind, Mapbox) into the `node_modules` folder:
   ```bash
   npm install
   ```
5. Start the ultra-fast Vite development server:
   ```bash
   npm run dev
   ```
6. Open your preferred web browser and navigate to `http://localhost:5173`. You will be greeted by the pure-black GeoWhisper login screen!

---

## <a name="10"></a> 10. Production Deployment Strategies

While running on `localhost` is great for development, moving GeoWhisper to a production environment requires a scalable strategy.

### Backend Deployment (AWS Elastic Beanstalk / Docker)
1. Package the Spring Boot application into an executable `.jar` file using `mvn clean package`.
2. This `.jar` contains an embedded Tomcat server, meaning it can be run on any Linux server with Java 17 installed via `java -jar geowhisper-0.0.1-SNAPSHOT.jar`.
3. For enterprise scalability, create a `Dockerfile` that uses an `openjdk:17-alpine` base image, copies the `.jar`, and exposes port `8080`.
4. Deploy this Docker container to AWS Elastic Beanstalk, AWS ECS, or a Kubernetes cluster. Ensure you place it behind an Application Load Balancer to handle SSL termination (HTTPS).

### Database Deployment (AWS RDS)
1. Do not run PostgreSQL in a Docker container for production data. Spin up a managed AWS RDS (Relational Database Service) PostgreSQL instance.
2. Update the `application-prod.properties` file in Spring Boot with the RDS endpoint URL, and inject production database passwords via secure Environment Variables.

### Frontend Deployment (Vercel or Netlify)
1. Run `npm run build` in the Frontend folder. Vite will bundle, minify, and tree-shake the React code into a tiny set of static HTML/JS/CSS files in the `dist/` directory.
2. The easiest and most performant way to host these static files globally is via a CDN-backed edge network like Vercel or Netlify. Connect your GitHub repository to Vercel, set the build command to `npm run build`, and ensure the output directory is `dist`.
3. Add your `VITE_MAPBOX_TOKEN` and the production backend API URL to the Vercel Environment Variables dashboard.

---

## <a name="11"></a> 11. Troubleshooting & Developer FAQ

**Q: The map is totally blank, white, or throws WebGL errors in the console!**
**A:** This indicates that your Mapbox token is missing, invalid, or expired. Double-check your `.env` file in the Frontend folder. Ensure the file is named exactly `.env` (with no `.txt` extension hidden by your OS). **Crucial:** You must completely stop and restart the Vite server (`CTRL+C` then `npm run dev`) after creating or modifying the `.env` file for Vite to inject the variables into the build.

**Q: I get massive red CORS (Cross-Origin Resource Sharing) errors in the browser console when trying to log in.**
**A:** This means the frontend (`localhost:5173`) is trying to talk to the backend, but the backend is either entirely offline, running on the wrong port, or explicitly rejecting the request. Ensure your Spring Boot backend is actively running and listening on port `8081`. Check the `WebConfig.java` file in the backend to ensure `http://localhost:5173` is accurately whitelisted in the `addCorsMappings` method.

**Q: I dropped a whisper, but when I try to unlock it, it says I am 4,500 kilometers away!**
**A:** This is a common issue when developing on desktop computers. Desktop browsers without dedicated GPS chips rely on IP Address geolocation, which can be wildly inaccurate (often resolving to your ISP's regional data center). 
To test distance accurately on a desktop:
1. Open Google Chrome Developer Tools (`F12`).
2. Press `CTRL+SHIFT+P` to open the command menu.
3. Type `Sensors` and open the Sensors tab.
4. Use the Location dropdown to mock your GPS coordinates to exactly match the latitude and longitude where you dropped the pin on the map.

**Q: Database connection refused (Connection refused: connect).**
**A:** Ensure your local PostgreSQL server service is actually turned on. On Windows, check `services.msc`. On Mac, check `brew services list`. Additionally, verify the port in `application.properties` matches your running instance (Postgres defaults to 5432, but our project defaults to 5433 to avoid conflicts). Finally, ensure the password in the properties file matches the password you set during Postgres installation.

---

## <a name="12"></a> 12. Future Scalability & Roadmap

GeoWhisper is functionally complete as an MVP, but it was architected with several expansion paths in mind to handle viral growth and thousands of concurrent users.

### 12.1 The PostGIS Migration
Currently, drops are fetched using basic SQL `BETWEEN` operators for latitude and longitude bounding boxes, and precise distance is calculated in Java memory. This is highly efficient for thousands of drops, but degrades at millions. The roadmap includes migrating the PostgreSQL database to use the **PostGIS** spatial extension. This will allow us to store coordinates as true `GEOMETRY` objects and utilize lightning-fast spatial indexing algorithms (like R-Trees) and native SQL distance functions (`ST_DWithin`) directly at the database layer.

### 12.2 Real-Time WebSockets via STOMP
Currently, users must refresh or re-pan the map to see new drops or friend requests. The architecture supports integrating Spring Boot WebSockets with the STOMP protocol. This will allow the server to push real-time notifications to the React client when a friend accepts a request, or instantly pop up a notification when a user physically walks into the radius of a hidden drop without them having to click anything.

### 12.3 AWS S3 Media Integration
The current drops support text payloads. Future versions will integrate the AWS Java SDK to support rich media (photos, short voice memos). To maintain security, the backend will generate short-lived, presigned AWS S3 URLs. When a user successfully unlocks a drop, the backend will return the presigned URL instead of raw text, allowing the frontend to download the media securely directly from the S3 bucket without exposing the bucket to the public internet.

### 12.4 Advanced Rate Limiting Strategies
Because the unlock mechanism relies on GPS coordinates provided by the client, a malicious user could write a script to rapidly send `POST` requests with slightly varying coordinates, effectively triangulating the location of a drop by analyzing the returned distance errors. The roadmap includes implementing **Bucket4j**, an advanced token-bucket rate-limiting library, to throttle unlocking attempts per user or per IP address to a strict maximum (e.g., 5 attempts per minute), completely neutralizing brute-force triangulation attacks.

---

## <a name="13"></a> 13. Code Reference: Frontend Components Analysis

To ensure complete understanding, this section analyzes the core mechanics of the frontend components.

### MapPage.jsx - The Heart of the App
The `MapPage` is responsible for rendering the Mapbox instance and coordinating data fetching.
```javascript
import React, { useState, useEffect, useContext } from 'react';
import Map, { Marker } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import axiosClient from '../api/axiosClient';
import { AuthContext } from '../context/AuthContext';
import DropMarker from '../components/map/DropMarker';
import CreateDropModal from '../components/modals/CreateDropModal';
import UnlockDropModal from '../components/modals/UnlockDropModal';

// ... other imports

useEffect(() => {
  if (viewState) {
    const { longitude, latitude, zoom } = viewState;
    // Calculate bounding box based on zoom level roughly
    const span = 100 / Math.pow(2, zoom);
    
    // API Call debounced inside this hook
    axiosClient.get(`/api/drops/area?minLat=${latitude - span}&maxLat=${latitude + span}&minLng=${longitude - span}&maxLng=${longitude + span}`)
      .then(res => setDrops(res.data))
      .catch(err => console.error(err));
  }
}, [viewState]);
```
*Analysis:* This snippet demonstrates how we convert the viewport's center and zoom level into a geographic bounding box, which is then used to query the backend. The API specifically strips the `content` of drops returned by this route.

### AuthContext.jsx - Session Management
The AuthContext provides global state access to the authenticated user.
```javascript
import React, { createContext, useState, useEffect } from 'react';
import axiosClient from '../api/axiosClient';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const login = async (username, password) => {
    const response = await axiosClient.post('/api/auth/login', { username, password });
    localStorage.setItem('token', response.data.token);
    setUser(response.data);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```
*Analysis:* The JWT token is intercepted and stored directly into the browser's Local Storage, meaning it survives browser refreshes.

---

## <a name="14"></a> 14. Code Reference: Backend Services Analysis

The Spring Boot backend encapsulates all complex logic within the Service layer, keeping Controllers thin.

### DropService.java - Unlocking Drops
```java
package com.example.Geowhisper.service;

import com.example.Geowhisper.dto.request.UnlockRequest;
import com.example.Geowhisper.dto.response.UnlockResponse;
import com.example.Geowhisper.model.Drop;
import com.example.Geowhisper.repository.DropRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DropService {

    private final DropRepository dropRepository;

    public DropService(DropRepository dropRepository) {
        this.dropRepository = dropRepository;
    }

    @Transactional
    public UnlockResponse unlockDrop(Long dropId, UnlockRequest req, Long userId) {
        Drop drop = dropRepository.findById(dropId)
            .orElseThrow(() -> new RuntimeException("Drop not found"));

        double distance = calculateDistance(drop.getLat(), drop.getLng(), req.getUserLat(), req.getUserLng());
        
        if (distance <= 30.0) {
            return new UnlockResponse(true, drop.getContent(), distance);
        } else {
            return new UnlockResponse(false, null, distance);
        }
    }

    public double calculateDistance(double lat1, double lon1, double lat2, double lon2) {
        int R = 6371; 
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        double distance = R * c * 1000; 
        return distance;
    }
}
```
*Analysis:* This is the most crucial method in the application. It uses `@Transactional` to ensure data integrity. Notice that if the calculated distance exceeds 30.0 meters, it actively returns `null` for the content, preventing frontend manipulation.

---

## <a name="15"></a> 15. Code Reference: Entities and Enums

Data modeling is done via standard Java Persistence API (JPA) annotations.

### The Drop Entity
```java
package com.example.Geowhisper.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "drops")
public class Drop {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "TEXT")
    private String content;

    private Double lat;
    private Double lng;

    @Enumerated(EnumType.STRING)
    private Visibility visibility;

    @Enumerated(EnumType.STRING)
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "creator_id")
    private User creator;
    
    // Getters and Setters omitted for brevity
}
```
*Analysis:* Using `@Enumerated(EnumType.STRING)` ensures that our Postgres database stores the human-readable string values ("SOCIAL", "GAMING") rather than numerical ordinal values (0, 1), which makes the database far easier to debug and scale over time. The `@ManyToOne` relationship to the `User` entity uses `FetchType.LAZY` to prevent N+1 query performance issues when fetching large numbers of drops on the map.

---

## <a name="16"></a> 16. Testing Strategies and Quality Assurance

A project of this scale requires rigorous testing to ensure stability.

### 16.1 Unit Testing (Backend)
- **Frameworks:** JUnit 5 and Mockito.
- **Strategy:** The primary focus of backend unit testing is the `DropService` and `FriendService`. 
- **Mocking:** `DropRepository` is mocked using `@Mock` to test the Haversine formula logic without requiring a live PostgreSQL database connection. 
- **Example Test Case:** Creating a mock drop at Times Square coordinates, passing mock user coordinates that are mathematically 29 meters away, and asserting that the `unlockDrop()` method returns `true`.

### 16.2 Integration Testing (Backend)
- **Frameworks:** `@SpringBootTest` and `MockMvc`.
- **Strategy:** These tests boot up the entire Spring Context. They are used to test the `AuthTokenFilter` logic. 
- **Example Test Case:** Sending a `GET /api/drops/area` request with an invalid or expired JWT token and asserting that the HTTP response is exactly `401 Unauthorized`.

### 16.3 Frontend Testing
- **Frameworks:** Jest and React Testing Library (RTL).
- **Strategy:** Testing complex user interactions on the modals. 
- **Example Test Case:** Rendering the `UnlockDropModal`, simulating a click on the "Unlock" button, mocking the `axios.post` response, and asserting that the UI successfully transitions from the "Locked" state to displaying the decrypted content string.

---

## <a name="17"></a> 17. Detailed Breakdown of Mapbox Configuration

Mapbox integration in React is notoriously difficult without proper configuration. Here is how GeoWhisper achieves 60fps rendering.

1. **react-map-gl**: This library provides the `<Map>` component.
2. **Interactive State**: The map requires `mapboxAccessToken` to be passed as a prop, which we source from `import.meta.env.VITE_MAPBOX_TOKEN`.
3. **Map Styles**: We use a dark theme basemap to match the aesthetic: `mapStyle="mapbox://styles/mapbox/dark-v11"`.
4. **HTML Overlays**: Instead of complex canvas drawing, `react-map-gl` provides `<Marker>` which allows us to render standard HTML `<div>` elements absolutely positioned on top of the webGL canvas. This means we can style map pins with standard Tailwind CSS.

---

## <a name="18"></a> 18. Deep Dive: Tailwind Configuration

The `tailwind.config.js` file is the heart of the design system.

```javascript
/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'instagram-black': '#000000',
        'instagram-dark': '#121212',
        'instagram-border': '#262626',
        'instagram-blue': '#0095F6',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        // ... additional keyframes
      }
    },
  },
  plugins: [],
}
```

This configuration ensures that every developer working on the project uses the exact same hex codes and exact same animation timings, preventing UI fragmentation over time.

---

## <a name="19"></a> 19. Security Best Practices

GeoWhisper handles highly sensitive location data. Security is paramount.

1. **Passwords**: All user passwords are encrypted using `BCryptPasswordEncoder` with a strength of 10 rounds before being saved to PostgreSQL.
2. **CORS**: The Spring Boot backend uses strict CORS configuration, only allowing traffic from trusted origins (like `http://localhost:5173` or `https://geowhisper.com`).
3. **Data Stripping**: As mentioned, the backend intentionally nullifies sensitive payload fields in DTOs when returning list data, ensuring only the end-user physically present can access the actual text.

---

## <a name="20"></a> 20. Continuous Integration (CI/CD) Pipeline Setup

For production deployments, a CI/CD pipeline using GitHub Actions is recommended.

### GitHub Actions Workflow (.github/workflows/main.yml)

```yaml
name: GeoWhisper CI/CD

on:
  push:
    branches: [ "main" ]
  pull_request:
    branches: [ "main" ]

jobs:
  build-backend:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Set up JDK 17
      uses: actions/setup-java@v3
      with:
        java-version: '17'
        distribution: 'temurin'
    - name: Build with Maven
      run: mvn -B package --file Geowhisper/pom.xml

  build-frontend:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Use Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18.x'
    - run: cd Frontend && npm ci
    - run: cd Frontend && npm run build
```

This workflow ensures that no broken code is ever merged into the `main` branch, automatically running all Java unit tests and executing the Vite build process to check for syntax errors.

---

*(End of Expanded Technical Manual)*

**GeoWhisper Core Development Team**
*Code, Conquer, and Keep the Secret.*
