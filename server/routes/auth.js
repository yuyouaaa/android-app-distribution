const express = require('express');
const router = express.Router();
const { User } = require('../models');
const { generateToken } = require('../middleware/auth');

/**
 * 用户注册
 */
router.post('/register', async (req, res) => {
    try {
        const { username, password, email } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: '用户名和密码不能为空'
            });
        }

        const existingUser = await User.findOne({ where: { username } });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: '用户名已存在'
            });
        }

        const user = await User.createUser({
            username,
            password,
            email,
            role: 'user'
        });

        const token = generateToken(user);

        res.status(201).json({
            success: true,
            message: '注册成功',
            data: {
                user: user.toJSON(),
                token
            }
        });

    } catch (error) {
        console.error('注册失败:', error);
        res.status(500).json({
            success: false,
            message: '注册失败',
            error: error.message
        });
    }
});

/**
 * 用户登录
 */
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: '用户名和密码不能为空'
            });
        }

        const user = await User.findOne({ where: { username } });
        if (!user) {
            return res.status(401).json({
                success: false,
                message: '用户名或密码错误'
            });
        }

        const isValid = await user.validatePassword(password);
        if (!isValid) {
            return res.status(401).json({
                success: false,
                message: '用户名或密码错误'
            });
        }

        const token = generateToken(user);

        res.json({
            success: true,
            message: '登录成功',
            data: {
                user: user.toJSON(),
                token
            }
        });

    } catch (error) {
        console.error('登录失败:', error);
        res.status(500).json({
            success: false,
            message: '登录失败',
            error: error.message
        });
    }
});

/**
 * 获取当前用户信息
 */
router.get('/me', require('../middleware/auth').authenticateToken, async (req, res) => {
    res.json({
        success: true,
        data: req.user.toJSON()
    });
});

module.exports = router;
