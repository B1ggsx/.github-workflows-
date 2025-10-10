// Test the ternary syntax
const TestComponent = () => {
  const loading = false;
  const hasData = true;
  
  return (
    <div>
      {loading ? (
        <div>Loading...</div>
      ) : hasData ? (
        <div>Has data</div>
      ) : (
        <div>No data</div>
      )}
    </div>
  );
};