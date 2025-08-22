// import React, { useEffect, useState } from "react";
// import { Navigate, useLocation } from "react-router-dom";

// export default function ProtectedRoute({ children }) {
//   const [isAuth, setIsAuth] = useState(null);
//   const location = useLocation();

//   useEffect(() => {
//     const token = localStorage.getItem("authToken");

//     if (!token) {
//       setIsAuth(false);
//       return;
//     }

//     fetch("http://localhost:3000/check-auth", {
//       method: "GET",
//       headers: {
//         Authorization: `Bearer ${token}`,
//       },
//     })
//       .then((res) => {
//         if (res.ok) {
//           setIsAuth(true);
//         } else {
//           setIsAuth(false);
//         }
//       })
//       .catch(() => setIsAuth(false));
//   }, []);

//   if (isAuth === null) {
//     return (
//       <div className="flex justify-center items-center h-screen text-lg">
//         Checking authentication...
//       </div>
//     );
//   }

//   return isAuth ? (
//     children
//   ) : (
//     <Navigate to="/login" replace state={{ from: location }} />
//   );
// }
