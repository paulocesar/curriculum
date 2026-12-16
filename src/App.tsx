import Grid from '@mui/material/Grid';
import Avatar from '@mui/material/Avatar';

function App() {
  return (
    <>
      <Grid container spacing={2} sx={{ backgroundColor: "#36383E", color: "white", borderRadius: 3, padding: 3 }}>
        <Grid size={6}>
          <a href="https://github.com/paulocesar" target="_blank">
            <Avatar
              alt="Paulo Cesar"
              src="https://github.com/paulocesar.png"
              sx={{ width: 200, height: 200 }} />
          </a>
        </Grid>
        <Grid size={6} sx={{ padding: 3 }} >
          <Grid container sx={{ textAlign: "right" }}>
            <Grid size={12}>Paulo César Gonçalves</Grid>
            <Grid size={12}>
              <a href="#" style={{ color: "white"}} >metasoft.brasil@gmail.com</a>
            </Grid>
            <Grid size={12}>
              <a href="#" style={{ color: "white"}}>(71) 99161-5809</a>
            </Grid>
            <Grid size={12}>
              <a href="https://github.com/paulocesar" style={{ color: "white"}}>github.com/paulocesar</a>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
      <Grid sx={{ padding: 3 }}>
        <h1>Hi</h1>
      </Grid>
    </>
  )
}

export default App
