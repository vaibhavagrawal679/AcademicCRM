# Full project scaffold for AcademiaCRM
# Run this script from the project root (AcademiaCRM) to recreate all files and folders.
$root = "C:/Users/MG/OneDrive/Desktop/MiniHack/AcademiaCRM"
function Write-File($path, $content) {
    $dir = Split-Path $path -Parent
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    Set-Content -Path $path -Value $content -Encoding UTF8
}
# Backend structure
New-Item -ItemType Directory -Force -Path "$root/backend/src/main/java/com/academiacrm" | Out-Null
New-Item -ItemType Directory -Force -Path "$root/backend/src/main/resources" | Out-Null
# pom.xml
$pom = @'
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>
    <groupId>com.academiacrm</groupId>
    <artifactId>academia-crm-backend</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <packaging>jar</packaging>
    <name>AcademiaCRM Backend</name>
    <description>Spring Boot backend for AcademiaCRM</description>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.2.2</version>
        <relativePath/>
    </parent>
    <properties>
        <java.version>21</java.version>
    </properties>
    <dependencies>
        <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-web</artifactId></dependency>
        <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-data-jpa</artifactId></dependency>
        <dependency><groupId>com.mysql</groupId><artifactId>mysql-connector-j</artifactId><scope>runtime</scope></dependency>
        <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-validation</artifactId></dependency>
        <dependency><groupId>io.jsonwebtoken</groupId><artifactId>jjwt-api</artifactId><version>0.12.5</version></dependency>
        <dependency><groupId>io.jsonwebtoken</groupId><artifactId>jjwt-impl</artifactId><version>0.12.5</version><scope>runtime</scope></dependency>
        <dependency><groupId>io.jsonwebtoken</groupId><artifactId>jjwt-jackson</artifactId><version>0.12.5</version><scope>runtime</scope></dependency>
        <dependency><groupId>org.projectlombok</groupId><artifactId>lombok</artifactId><optional>true</optional></dependency>
        <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-test</artifactId><scope>test</scope></dependency>
        <dependency><groupId>com.theokanning.openai-gpt3-java</groupId><artifactId>client</artifactId><version>0.12.0</version></dependency>
    </dependencies>
    <build>
        <plugins>
            <plugin><groupId>org.springframework.boot</groupId><artifactId>spring-boot-maven-plugin</artifactId></plugin>
        </plugins>
    </build>
</project>
'@
Write-File "$root/backend/pom.xml" $pom
# Application class
$appJava = @'
package com.academiacrm;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
@SpringBootApplication
public class AcademiaCrmApplication { public static void main(String[] args) { SpringApplication.run(AcademiaCrmApplication.class, args); } }
'@
Write-File "$root/backend/src/main/java/com/academiacrm/AcademiaCrmApplication.java" $appJava
# Security config
$security = @'
package com.academiacrm.config;
import io.jsonwebtoken.Claims;import io.jsonwebtoken.Jwts;import jakarta.servlet.FilterChain;import jakarta.servlet.ServletException;import jakarta.servlet.http.HttpServletRequest;import jakarta.servlet.http.HttpServletResponse;import org.springframework.beans.factory.annotation.Value;import org.springframework.context.annotation.Bean;import org.springframework.context.annotation.Configuration;import org.springframework.http.HttpMethod;import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;import org.springframework.security.config.annotation.web.builders.HttpSecurity;import org.springframework.security.config.http.SessionCreationPolicy;import org.springframework.security.core.context.SecurityContextHolder;import org.springframework.security.web.SecurityFilterChain;import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;import java.io.IOException;import java.util.Collections;
@Configuration
public class SecurityConfig {
    @Value("${jwt.secret}") private String jwtSecret;
    @Bean public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.csrf(csrf -> csrf.disable())
            .sessionManagement(sess -> sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/leads/**").hasAnyRole("ADMIN","EXECUTIVE")
                .anyRequest().authenticated())
            .addFilterBefore(new JwtAuthFilter(jwtSecret), UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
class JwtAuthFilter extends org.springframework.web.filter.OncePerRequestFilter {
    private final String secret; JwtAuthFilter(String secret){this.secret=secret;}
    @Override protected void doFilterInternal(HttpServletRequest req,HttpServletResponse res,FilterChain chain) throws ServletException, IOException {
        String hdr = req.getHeader("Authorization");
        if (hdr!=null && hdr.startsWith("Bearer ")) {
            String token = hdr.substring(7);
            try { Claims c = Jwts.parserBuilder().setSigningKey(secret.getBytes()).build().parseClaimsJws(token).getBody(); String u = c.getSubject(); UsernamePasswordAuthenticationToken a = new UsernamePasswordAuthenticationToken(u,null,Collections.emptyList()); SecurityContextHolder.getContext().setAuthentication(a); } catch(Exception ignored){}
        }
        chain.doFilter(req,res);
    }
}
'@
Write-File "$root/backend/src/main/java/com/academiacrm/config/SecurityConfig.java" $security
# Auth controller
$authCtrl = @'
package com.academiacrm.controller;
import io.jsonwebtoken.Jwts;import io.jsonwebtoken.SignatureAlgorithm;import jakarta.validation.Valid;import lombok.AllArgsConstructor;import lombok.Data;import lombok.NoArgsConstructor;import org.springframework.beans.factory.annotation.Value;import org.springframework.http.ResponseEntity;import org.springframework.web.bind.annotation.*;import java.util.Date;
@RestController @RequestMapping("/api/auth") public class AuthController {
    @Value("${jwt.secret}") private String jwtSecret;
    @PostMapping("/login") public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest req) {
        String token = Jwts.builder().setSubject(req.getUsername()).setIssuedAt(new Date()).setExpiration(new Date(System.currentTimeMillis()+86400000)).signWith(SignatureAlgorithm.HS256, jwtSecret.getBytes()).compact();
        return ResponseEntity.ok(new LoginResponse(token));
    }
}
@Data @NoArgsConstructor @AllArgsConstructor class LoginRequest { private String username; private String password; }
@Data @NoArgsConstructor @AllArgsConstructor class LoginResponse { private String token; }
'@
Write-File "$root/backend/src/main/java/com/academiacrm/controller/AuthController.java" $authCtrl
# Lead entity
$leadEntity = @'
package com.academiacrm.model;
import jakarta.persistence.*;import lombok.AllArgsConstructor;import lombok.Data;import lombok.NoArgsConstructor;import java.time.LocalDateTime;
@Entity @Table(name="leads") @Data @NoArgsConstructor @AllArgsConstructor public class Lead {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    private String institutionName; private String location; private String institutionType; private Integer studentStrength; private String website; private String contactPerson; private String designation; private String email; private String phoneNumber; private String programInterest; private String leadSource; private String leadStatus; private String assignedExecutive; private String notes; private LocalDateTime createdDate; private LocalDateTime updatedDate;
}
'@
Write-File "$root/backend/src/main/java/com/academiacrm/model/Lead.java" $leadEntity
# Lead repository
$leadRepo = @'
package com.academiacrm.repository;import com.academiacrm.model.Lead;import org.springframework.data.jpa.repository.JpaRepository;import org.springframework.stereotype.Repository;@Repository public interface LeadRepository extends JpaRepository<Lead,Long> {}
'@
Write-File "$root/backend/src/main/java/com/academiacrm/repository/LeadRepository.java" $leadRepo
# Lead controller
$leadCtrl = @'
package com.academiacrm.controller;import com.academiacrm.model.Lead;import com.academiacrm.repository.LeadRepository;import jakarta.validation.Valid;import lombok.RequiredArgsConstructor;import org.springframework.http.ResponseEntity;import org.springframework.web.bind.annotation.*;import java.time.LocalDateTime;import java.util.List;
@RestController @RequestMapping("/api/leads") @RequiredArgsConstructor public class LeadController {
    private final LeadRepository leadRepository;
    @GetMapping public List<Lead> all() { return leadRepository.findAll(); }
    @PostMapping public Lead create(@Valid @RequestBody Lead l) { l.setCreatedDate(LocalDateTime.now()); l.setUpdatedDate(LocalDateTime.now()); return leadRepository.save(l); }
    @PutMapping("/{id}") public ResponseEntity<Lead> update(@PathVariable Long id,@Valid @RequestBody Lead upd) { return leadRepository.findById(id).map(e->{ upd.setId(id); upd.setCreatedDate(e.getCreatedDate()); upd.setUpdatedDate(LocalDateTime.now()); leadRepository.save(upd); return ResponseEntity.ok(upd); }).orElseGet(() -> ResponseEntity.notFound().build()); }
    @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id) { return leadRepository.findById(id).map(l->{ leadRepository.delete(l); return ResponseEntity.noContent().build(); }).orElseGet(() -> ResponseEntity.notFound().build()); }
}
'@
Write-File "$root/backend/src/main/java/com/academiacrm/controller/LeadController.java" $leadCtrl
# application.yml
$appYml = @'
server:
  port: 8080
spring:
  datasource:
    url: jdbc:mysql://localhost:3306/academiacrm?useSSL=false&allowPublicKeyRetrieval=true
    username: root
    password: password
  jpa:
    hibernate:
      ddl-auto: update
    show-sql: true
jwt:
  secret: YourSuperSecretKeyChangeMe
'@
Write-File "$root/backend/src/main/resources/application.yml" $appYml
# Frontend files
# package.json (overwrite to ensure consistency)
$pkg = @'
{
  "name": "academia-crm-frontend",
  "version": "0.1.0",
  "private": true,
  "scripts": { "dev": "vite", "build": "vite build", "preview": "vite preview" },
  "dependencies": { "react": "^18.2.0", "react-dom": "^18.2.0", "axios": "^1.7.2", "openai": "^4.31.2", "tailwindcss": "^3.4.1", "@radix-ui/react-icons": "^1.3.0", "@radix-ui/react-dropdown-menu": "^1.0.4", "shadcn/ui": "^0.2.0", "recharts": "^2.12.0" },
  "devDependencies": { "vite": "^5.2.0", "@vitejs/plugin-react": "^4.2.1", "postcss": "^8.4.38", "autoprefixer": "^10.4.17" }
}
'@
Write-File "$root/frontend/package.json" $pkg
# vite.config.js
$vite = @'
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({ plugins: [react()], server: { port: 3000 } });
'@
Write-File "$root/frontend/vite.config.js" $vite
# tailwind.config.js
$tw = @'
/** @type {import('tailwindcss').Config} */
module.exports = { content: ['./src/**/*.{js,jsx,ts,tsx}'], theme: { extend: {} }, plugins: [require('@tailwindcss/forms')], };
'@
Write-File "$root/frontend/tailwind.config.js" $tw
# index.html
$indexHtml = @'
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>AcademiaCRM</title>
</head>
<body class="bg-gray-100"><div id="root"></div><script type="module" src="/src/main.jsx"></script></body>
</html>
'@
Write-File "$root/frontend/index.html" $indexHtml
# src
New-Item -ItemType Directory -Force -Path "$root/frontend/src" | Out-Null
# main.jsx
$main = @'
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode><App /></React.StrictMode>
);
'@
Write-File "$root/frontend/src/main.jsx" $main
# index.css
$css = @'
@tailwind base;
@tailwind components;
@tailwind utilities;
'@
Write-File "$root/frontend/src/index.css" $css
# App.jsx
$app = @'
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LeadsPage from './pages/LeadsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
function App() {
  const isAuth = !!localStorage.getItem('token');
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/leads" element={isAuth ? <LeadsPage /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to={isAuth ? '/leads' : '/login'} replace />} />
      </Routes>
    </Router>
  );
}
export default App;
'@
New-Item -ItemType Directory -Force -Path "$root/frontend/src/pages" | Out-Null
Write-File "$root/frontend/src/App.jsx" $app
# LoginPage.jsx
$login = @'
import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const handle = async e => { e.preventDefault(); try { const res = await axios.post('http://localhost:8080/api/auth/login', { username, password }); localStorage.setItem('token', res.data.token); navigate('/leads'); } catch { alert('Login failed'); } };
  return (<div className="flex items-center justify-center h-screen"><form onSubmit={handle} className="bg-white p-6 rounded shadow-md w-80"><h2 className="text-2xl mb-4 text-center">AcademiaCRM Login</h2><div className="mb-4"><label className="block mb-1">Username</label><input type="text" value={username} onChange={e=>setUsername(e.target.value)} className="w-full border rounded px-2 py-1" required /></div><div className="mb-4"><label className="block mb-1">Password</label><input type="password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full border rounded px-2 py-1" required /></div><button type="submit" className="w-full bg-blue-600 text-white py-2 rounded">Login</button></form></div>);
}
'@
Write-File "$root/frontend/src/pages/LoginPage.jsx" $login
# LeadsPage.jsx
$leads = @'
import React, { useEffect, useState } from 'react';
import axios from 'axios';
export default function LeadsPage() {
  const [leads, setLeads] = useState([]);
  const [form, setForm] = useState({ institutionName: '', location: '', institutionType: '' });
  const token = localStorage.getItem('token');
  const headers = { Authorization: `Bearer ${token}` };
  const fetch = async () => { const r = await axios.get('http://localhost:8080/api/leads', { headers }); setLeads(r.data); };
  useEffect(() => { fetch(); }, []);
  const onChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const add = async e => { e.preventDefault(); await axios.post('http://localhost:8080/api/leads', form, { headers }); setForm({ institutionName: '', location: '', institutionType: '' }); fetch(); };
  return (<div className="p-6"><h1 className="text-3xl mb-4">Leads</h1><form onSubmit={add} className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6"><input name="institutionName" placeholder="Institution Name" value={form.institutionName} onChange={onChange} className="border p-2" required /><input name="location" placeholder="Location" value={form.location} onChange={onChange} className="border p-2" required /><input name="institutionType" placeholder="Type" value={form.institutionType} onChange={onChange} className="border p-2" required /><button type="submit" className="col-span-3 bg-green-600 text-white p-2 rounded">Add Lead</button></form><table className="min-w-full bg-white"><thead><tr><th className="border px-4 py-2">ID</th><th className="border px-4 py-2">Institution</th><th className="border px-4 py-2">Location</th><th className="border px-4 py-2">Type</th></tr></thead><tbody>{leads.map(l => (<tr key={l.id}><td className="border px-4 py-2">{l.id}</td><td className="border px-4 py-2">{l.institutionName}</td><td className="border px-4 py-2">{l.location}</td><td className="border px-4 py-2">{l.institutionType}</td></tr>))}</tbody></table></div>);
}
'@
Write-File "$root/frontend/src/pages/LeadsPage.jsx" $leads
# Docker files
$dockerBackend = @'
FROM eclipse-temurin:21-jdk-alpine
WORKDIR /app
COPY backend/pom.xml .
COPY backend/src ./src
RUN ./mvnw -B package --skipTests
EXPOSE 8080
ENTRYPOINT ["java","-jar","target/academia-crm-backend-0.0.1-SNAPSHOT.jar"]
'@
Write-File "$root/docker/Dockerfile.backend" $dockerBackend
$dockerFrontend = @'
FROM node:20-alpine as build
WORKDIR /app
COPY frontend/package.json ./
RUN npm install
COPY frontend/ ./
RUN npm run build
FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
'@
Write-File "$root/docker/Dockerfile.frontend" $dockerFrontend
# docker-compose.yml
$compose = @'
version: "3.8"
services:
  mysql:
    image: mysql:8.0
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: password
      MYSQL_DATABASE: academiacrm
    ports: ["3306:3306"]
    volumes: ["mysql-data:/var/lib/mysql"]
  backend:
    build:
      context: .
      dockerfile: docker/Dockerfile.backend
    depends_on: [mysql]
    environment:
      SPRING_DATASOURCE_URL: jdbc:mysql://mysql:3306/academiacrm?useSSL=false&allowPublicKeyRetrieval=true
      SPRING_DATASOURCE_USERNAME: root
      SPRING_DATASOURCE_PASSWORD: password
      JWT_SECRET: YourSuperSecretKeyChangeMe
    ports: ["8080:8080"]
  frontend:
    build:
      context: .
      dockerfile: docker/Dockerfile.frontend
    depends_on: [backend]
    ports: ["3000:80"]
volumes:
  mysql-data:
'@
Write-File "$root/docker-compose.yml" $compose
Write-Host "Scaffold script written to $root/full_scaffold.ps1. You can now run it (or just start docker compose)."
