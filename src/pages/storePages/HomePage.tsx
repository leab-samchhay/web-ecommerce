import Category from "./Category"
import HeroSection from "./HeroSection"

const HomePage = () => {
    return (
        <div className="space-y-5">
            <HeroSection/>
            <Category/>
            <div>HomePage</div>
        </div>
    )
}

export default HomePage