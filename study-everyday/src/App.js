import React, { useState } from 'react';

function App() {
  // 1. 상태(가방) 정의
  const [inputValue, setInputValue] = useState(""); // 입력창에 쓰는 글자
  const [todos, setTodos] = useState([]); // 할 일 목록들이 담길 배열(바구니)

  // 2. 할 일을 바구니에 추가하는 함수
  const addItem = () => {
    if (inputValue.trim() === "") return; // 빈 칸이면 아무것도 안 함!
    
    // 기존 바구니 내용을 다 쏟아붓고([...todos]), 그 뒤에 새 글자를 추가함
    setTodos([...todos,inputValue]); 
    setInputValue(""); // 추가했으니 입력창은 다시 비워줌
 
};

};

  // 3. 할 일을 지우는 함수
  const deleteItem = (index) => {
    // index(순서)가 내가 선택한 것과 '다른' 녀석들만 남겨서 새 바구니를 만듦
    if (window.confirm('${todos[index]} 항목을 삭제할거임?')){

    const newTodos = todos.filter((_, i) => i !== index);
    setTodos(newTodos);
    } else {
        console.log("삭제 취소");
    }
  };
   return (
    <div style={{ padding: '20px' }}>
      <h1>📝 나의 할 일 목록</h1>
      
      {/* 입력창: 글자를 쓸 때마다 inputValue 상태를 업데이트함 */}
      <input 
        value={inputValue} 
        onChange={(e) => setInputValue(e.target.value)} 
        placeholder="할 일을 입력하세요"
      />
      <button onClick={addItem}>추가</button>
    <p>남은 할 일: {todos.filter(t => !t.isDone).length}개</p>
<button onClick={() => setTodos([])}>전체 삭제</button>

      <hr />

      {/* 할 일 목록 보여주기 */}
      <ul>
        {todos.map((item, index) => (
          <li key={index}>
            {item} 
            <button onClick={() => deleteItem(index)} style={{ marginLeft: '20px' }}>
              삭제
            </button>


          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;