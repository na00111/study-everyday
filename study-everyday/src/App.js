import { useState } from 'react';

function App() {
const [isLoggedIn, setIsLoggedIn] = useState(false);
const handleClick = () => {
    console.log("버튼이 클릭됨");
    setIsLoggedIn(true);
};

return ( 
    <div style={{ padding: '20px' }}>
        <h1>첫 로그인 앱</h1>
    {isLoggedIn ? (
        <div>
            <p>환영함</p>
            <button onClick={() => setIsLoggedIn(false)}>로그아웃</button>
    </div>
) : (
    <div>
        <p>로그인이 필요</p>
        <button onClick={handleClick}>로그인하기</button>
    </div>
)
}
</div>
);
}
export default App;