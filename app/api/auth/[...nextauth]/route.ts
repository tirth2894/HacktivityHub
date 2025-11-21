import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { firestore } from "../../../../lib/firebaseAdmin"; // Adjust path as needed for your app directory structure
import { User } from "../../../../models/user"; // Import your User model

const handler = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials) return null;
        const { email, password } = credentials;

        // 1. Look up the user in Firestore by email
        const snapshot = await firestore
          .collection("Users")
          .where("email", "==", email)
          .limit(1)
          .get();

        // If no user is found, return null
        if (snapshot.empty) {
          console.log("User not found.");
          return null;
        }

        // 2. Get the user data and check the password
        const userDoc = snapshot.docs[0];
        const user = userDoc.data() as User; // Use the User model for type-safety
       
        console.log(userDoc)
        console.log(user)

         // Check if the user account is banned, inactive, or deleted
        if (["banned", "inactive", "deleted"].includes(user.accountStatus)) {
          console.log("User account is not active.");
          return null; // stops login
        }

        // Ensure the stored password is valid and hash it for comparison
        if (!user.password || typeof user.password !== 'string') {
          console.log("Password field is missing or invalid.");
          return null;
        }

        // Compare the provided password with the hashed password from Firestore
        const isValid = await compare(password, user.password);

        // 3. Return a user object if credentials match
        if (isValid) {
          console.log("User authenticated successfully.");
          return {
            id: userDoc.id,
            email: user.email,
            name: user.username,
            role: user.role,
          };
        } else {
          // If passwords don't match, return null to fail the login
          console.log("Invalid password.");
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
});

export { handler as GET, handler as POST };
